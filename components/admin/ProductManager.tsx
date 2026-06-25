"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Plus, Edit2, Trash2, Loader2, AlertCircle, X, Upload, File as FileIcon, Image as ImageIcon, PlusCircle, Trash } from 'lucide-react';
import { useForm, SubmitHandler, Controller, useFieldArray } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import {
    Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from '@/components/ui/dialog';
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import Image from 'next/image';

// --- Zod Schema for Product Form ---
const powerModelSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Model name is required"),
  power: z.string().optional().nullable(),
  details: z.string().optional().nullable().refine(val => {
    if (!val || val.trim() === '') return true;
    try {
      JSON.parse(val);
      return true;
    } catch {
      return false;
    }
  }, { message: "Must be valid JSON or empty" }),
});

// --- NEW SPEC SCHEMA ---
const specSchema = z.object({
  key: z.string().min(1, "Spec key is required"),
  value: z.string().min(1, "Spec value is required"),
});

const productFormSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(3, "Product family name must be at least 3 characters"),
    category: z.string({ required_error: "Category is required." }).min(1, "Category is required"),
    powerRange: z.string().optional().nullable(),
    description: z.string().optional().nullable(),
    status: z.string().optional().default("active"),
    imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal('')).nullable(),
    brochureUrl: z.string().url("Invalid brochure URL").optional().or(z.literal('')).nullable(),
    features: z.string().optional().nullable(),
    powerModels: z.array(powerModelSchema).optional().default([]),
    specs: z.array(specSchema).optional().default([]), // <-- ADDED SPECS
});
type ProductFormData = z.infer<typeof productFormSchema>;
// ---

// --- Product Type Definition (matching API/Prisma) ---
type PowerModel = {
  id: string;
  name: string;
  power: string | null;
  details: any;
  productId: string;
}
type Product = {
    id: string;
    name: string;
    category: string;
    powerRange: string | null;
    description: string | null;
    status: string;
    imageUrl: string | null;
    brochureUrl: string | null;
    createdAt: string;
    updatedAt: string;
    features: string[];
    specs: any; // Will be a JSON object
    powerModels: PowerModel[];
};
// ---

// --- File Upload Function (Unchanged) ---
async function uploadFile(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch('/api/admin/uploads', { method: 'POST', body: formData });
    if (!response.ok) {
        const errorData = await response.json(); throw new Error(errorData.message || 'File upload failed');
    }
    const result = await response.json(); return result.url;
}
// ---

//
// --- ProductForm Component ---
//
function ProductForm({ product, onSubmit, onCancel, isLoading }: {
    product: ProductFormData | null;
    onSubmit: (data: ProductFormData, imageUrl?: string | null, brochureUrl?: string | null) => Promise<void>;
    onCancel: () => void;
    isLoading: boolean;
}) {
    const { register, handleSubmit, formState: { errors }, reset, control, watch, setValue } = useForm<ProductFormData>({
        resolver: zodResolver(productFormSchema),
        defaultValues: product ? product : {
            name: '', category: '', powerRange: null, description: null,
            status: 'active', imageUrl: null, brochureUrl: null,
            features: null, powerModels: [], specs: [], // <-- ADDED SPECS
        },
    });

    const { fields: modelFields, append: appendModel, remove: removeModel } = useFieldArray({
      control,
      name: "powerModels"
    });

    // --- NEW FIELD ARRAY FOR SPECS ---
    const { fields: specFields, append: appendSpec, remove: removeSpec } = useFieldArray({
      control,
      name: "specs"
    });
    // ---

    const imageInputRef = useRef<HTMLInputElement>(null);
    const brochureInputRef = useRef<HTMLInputElement>(null);

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [brochureFile, setBrochureFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(product?.imageUrl || null);
    const [brochurePreview, setBrochurePreview] = useState<string | null>(product?.brochureUrl || null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);

    const currentImageUrl = watch('imageUrl');
    const currentBrochureUrl = watch('brochureUrl');

    useEffect(() => {
        const defaultVals = product ? product : {
            name: '', category: '', powerRange: null, description: null,
            status: 'active', imageUrl: null, brochureUrl: null,
            features: null, powerModels: [], specs: [] // <-- ADDED SPECS
        };
        reset(defaultVals);
        setImagePreview(defaultVals.imageUrl || null);
        setBrochurePreview(defaultVals.brochureUrl || null);
        setImageFile(null); setBrochureFile(null);
        if (imageInputRef.current) imageInputRef.current.value = "";
        if (brochureInputRef.current) brochureInputRef.current.value = "";
    }, [product, reset]);

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setImageFile(file); setValue('imageUrl', null);
            const reader = new FileReader();
            reader.onloadend = () => { setImagePreview(reader.result as string); }; reader.readAsDataURL(file);
        } else {
            setImageFile(null);
            if (!event.target.files || event.target.files.length === 0) {
                 setImagePreview(product?.imageUrl || null); setValue('imageUrl', product?.imageUrl || null);
            }
        }
    };

    const handleBrochureChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setBrochureFile(file); setValue('brochureUrl', null);
            setBrochurePreview(null);
        } else {
             setBrochureFile(null);
              if (!event.target.files || event.target.files.length === 0) {
                 setBrochurePreview(product?.brochureUrl || null); setValue('brochureUrl', product?.brochureUrl || null);
            }
        }
    };

    const handleFormSubmitWrapper = async (data: ProductFormData) => {
        setIsUploading(true); setUploadError(null);
        let finalImageUrl: string | null = data.imageUrl || null;
        let finalBrochureUrl: string | null = data.brochureUrl || null;

        try {
            if (imageFile) { finalImageUrl = await uploadFile(imageFile); }
            if (brochureFile) { finalBrochureUrl = await uploadFile(brochureFile); }
            await onSubmit(data, finalImageUrl, finalBrochureUrl);
        } catch (error: any) {
            console.error("Upload/Submit Error:", error); const errorMsg = error.message || 'An error occurred.';
            setUploadError(errorMsg); toast({ title: "Error", description: errorMsg, variant: "destructive" });
        } finally { setIsUploading(false); }
    };

    const categories = [
      { id: "UPS", name: "UPS" },
      { id: "Cooling", name: "Cooling & Modular Data Center" },
      { id: "Battery", name: "Battery" },
      { id: "PV Inverter", name: "PV Inverter" },
      { id: "Energy Storage", name: "Energy Storage System" },
      { id: "EV Charger", name: "EV Charger" },
    ];

    return (
        <form onSubmit={handleSubmit(handleFormSubmitWrapper)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            {product?.id && <input type="hidden" {...register('id')} />}

            <div>
                <Label htmlFor="name">Product Family Name *</Label>
                <Input id="name" {...register('name')} placeholder="e.g., Micropower Series" className={errors.name ? 'border-destructive' : ''} />
                {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                  <Label htmlFor="category">Category *</Label>
                  <Controller
                      name="category" control={control}
                      render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                              <SelectTrigger id="category" className={errors.category ? 'border-destructive' : ''}><SelectValue placeholder="Select a category" /></SelectTrigger>
                              <SelectContent>{categories.map(cat => <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>)}</SelectContent>
                          </Select>
                      )} />
                  {errors.category && <p className="text-sm text-destructive mt-1">{errors.category.message}</p>}
              </div>

              <div>
                  <Label htmlFor="status">Status</Label>
                  <Controller name="status" control={control} defaultValue="active"
                      render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                              <SelectTrigger id="status" className={errors.status ? 'border-destructive' : ''}><SelectValue placeholder="Select status" /></SelectTrigger>
                              <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="draft">Draft</SelectItem><SelectItem value="archived">Archived</SelectItem></SelectContent>
                          </Select>
                      )} />
                  {errors.status && <p className="text-sm text-destructive mt-1">{errors.status.message}</p>}
              </div>
            </div>

            <div>
                <Label htmlFor="powerRange">Power Range (for list page)</Label>
                <Input id="powerRange" {...register('powerRange')} placeholder="e.g., 600VA - 3kVA" className={errors.powerRange ? 'border-destructive' : ''} />
                {errors.powerRange && <p className="text-sm text-destructive mt-1">{errors.powerRange.message}</p>}
            </div>

            <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" {...register('description')} className={`min-h-[80px] ${errors.description ? 'border-destructive' : ''}`} />
                {errors.description && <p className="text-sm text-destructive mt-1">{errors.description.message}</p>}
            </div>

            <div>
                <Label htmlFor="features">Features (One per line)</Label>
                <Textarea 
                    id="features" 
                    {...register('features')} 
                    className={`min-h-[120px] ${errors.features ? 'border-destructive' : ''}`} 
                    placeholder="Reliable Power for Various Applications&#10;Auto-Restart Function&#10;Auto Charging at Off Mode" 
                />
                {errors.features && <p className="text-sm text-destructive mt-1">{errors.features.message}</p>}
            </div>
            
            {/* --- NEW SPECIFICATIONS SECTION --- */}
            <div className="space-y-4 rounded-lg border p-4">
              <div className="flex justify-between items-center">
                <Label className="text-base font-semibold">Specifications</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => appendSpec({ key: '', value: '' })}
                  className="flex items-center gap-1 text-accent"
                >
                  <PlusCircle className="w-4 h-4" />
                  Add Spec
                </Button>
              </div>

              {errors.specs && <p className="text-sm text-destructive mt-1">Please fix errors in Specifications.</p>}

              <div className="space-y-3 max-h-48 overflow-y-auto">
                {specFields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-12 gap-2 items-start">
                    <div className="col-span-5">
                      <Label htmlFor={`specs.${index}.key`} className="text-xs">Key *</Label>
                      <Input
                        id={`specs.${index}.key`}
                        {...register(`specs.${index}.key`)}
                        placeholder="e.g., Technology"
                        className={`h-8 ${errors.specs?.[index]?.key ? 'border-destructive' : ''}`}
                      />
                    </div>
                    
                    <div className="col-span-5">
                      <Label htmlFor={`specs.${index}.value`} className="text-xs">Value *</Label>
                      <Input
                        id={`specs.${index}.value`}
                        {...register(`specs.${index}.value`)}
                        placeholder="e.g., Double Conversion"
                        className={`h-8 ${errors.specs?.[index]?.value ? 'border-destructive' : ''}`}
                      />
                    </div>

                    <div className="col-span-2 flex justify-end pt-5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => removeSpec(index)}
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* --- END SPECIFICATIONS SECTION --- */}


            <div className="space-y-4 rounded-lg border p-4">
              <div className="flex justify-between items-center">
                <Label className="text-base font-semibold">Power Models</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => appendModel({ name: '', power: '', details: '' })}
                  className="flex items-center gap-1 text-accent"
                >
                  <PlusCircle className="w-4 h-4" />
                  Add Model
                </Button>
              </div>

              {errors.powerModels && <p className="text-sm text-destructive mt-1">Please fix errors in Power Models.</p>}

              <div className="space-y-3 max-h-48 overflow-y-auto">
                {modelFields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-12 gap-2 items-start border-b pb-3">
                    <input type="hidden" {...register(`powerModels.${index}.id`)} />
                    
                    <div className="col-span-5">
                      <Label htmlFor={`powerModels.${index}.name`} className="text-xs">Model Name *</Label>
                      <Input
                        id={`powerModels.${index}.name`}
                        {...register(`powerModels.${index}.name`)}
                        placeholder="e.g., MP-1060"
                        className={`h-8 ${errors.powerModels?.[index]?.name ? 'border-destructive' : ''}`}
                      />
                    </div>
                    
                    <div className="col-span-5">
                      <Label htmlFor={`powerModels.${index}.power`} className="text-xs">Power Rating</Label>
                      <Input
                        id={`powerModels.${index}.power`}
                        {...register(`powerModels.${index}.power`)}
                        placeholder="e.g., 600VA / 360W"
                        className="h-8"
                      />
                    </div>

                    <div className="col-span-2 flex justify-end pt-5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => removeModel(index)}
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="col-span-12">
                      <Label htmlFor={`powerModels.${index}.details`} className="text-xs">Other Details (Optional JSON)</Label>
                      <Textarea
                        id={`powerModels.${index}.details`}
                        {...register(`powerModels.${index}.details`)}
                        placeholder='e.g., { "Dimensions (mm)": "279x101x142", "Weight (kg)": 4.2 }'
                        className={`text-xs min-h-16 font-mono ${errors.powerModels?.[index]?.details ? 'border-destructive' : ''}`}
                      />
                      {errors.powerModels?.[index]?.details && <p className="text-sm text-destructive mt-1">{errors.powerModels[index]?.details?.message}</p>}
                    </div>

                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="imageFile">Product Image</Label>
                <div className="flex items-center gap-4">
                    <div className="w-20 h-20 border rounded bg-muted flex items-center justify-center overflow-hidden">
                        {imagePreview ? <Image src={imagePreview} alt="Preview" width={80} height={80} className="object-contain" /> : <ImageIcon className="w-8 h-8 text-muted-foreground" />}
                    </div>
                    <div className="flex-grow space-y-1">
                        <Input id="imageFile" type="file" accept="image/*" className="text-xs h-9 file:mr-2 file:text-xs file:h-7 file:px-2 file:rounded file:border-0 file:bg-muted file:text-foreground" ref={imageInputRef} onChange={handleImageChange} disabled={isLoading || isUploading} />
                        <input type="hidden" {...register('imageUrl')} />
                         {(imagePreview || imageFile) && (
                            <Button type="button" variant="ghost" size="sm" className="text-xs h-auto py-0.5 px-1 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => { setImageFile(null); setImagePreview(null); setValue('imageUrl', null); if (imageInputRef.current) imageInputRef.current.value = ""; }} disabled={isLoading || isUploading}>Remove Image</Button>
                         )} <p className="text-xs text-muted-foreground">Max 5MB.</p>
                    </div>
                </div>
                {errors.imageUrl && <p className="text-sm text-destructive mt-1">{errors.imageUrl.message}</p>}
            </div>

             <div className="space-y-2">
                <Label htmlFor="brochureFile">Brochure (PDF)</Label>
                 <div className="flex items-start gap-4">
                    <div className="w-20 h-20 border rounded bg-muted flex items-center justify-center text-center px-2">
                       {brochureFile ? (<div className="text-xs text-muted-foreground break-words">{brochureFile.name}</div>)
                       : currentBrochureUrl ? (<a href={currentBrochureUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-xs break-words" title="View Current Brochure"><FileIcon className="w-8 h-8 mx-auto mb-1"/>Current PDF</a>)
                       : (<FileIcon className="w-8 h-8 text-muted-foreground" />)}
                    </div>
                     <div className="flex-grow space-y-1">
                        <Input id="brochureFile" type="file" accept="application/pdf" className="text-xs h-9 file:mr-2 file:text-xs file:h-7 file:px-2 file:rounded file:border-0 file:bg-muted file:text-foreground" ref={brochureInputRef} onChange={handleBrochureChange} disabled={isLoading || isUploading} />
                        <input type="hidden" {...register('brochureUrl')} />
                        {(brochurePreview || brochureFile || currentBrochureUrl) && (
                            <Button type="button" variant="ghost" size="sm" className="text-xs h-auto py-0.5 px-1 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => { setBrochureFile(null); setBrochurePreview(null); setValue('brochureUrl', null); if (brochureInputRef.current) brochureInputRef.current.value = ""; }} disabled={isLoading || isUploading}>Remove Brochure</Button>
                        )} <p className="text-xs text-muted-foreground">Max 10MB. PDF only.</p>
                     </div>
                </div>
                 {errors.brochureUrl && <p className="text-sm text-destructive mt-1">{errors.brochureUrl.message}</p>}
            </div>

             {uploadError && <p className="text-sm text-destructive">{uploadError}</p>}

            <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading || isUploading}>Cancel</Button>
                <Button type="submit" disabled={isLoading || isUploading}>
                    {(isLoading || isUploading) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {product?.id ? 'Save Changes' : 'Create Product'}
                </Button>
            </DialogFooter>
        </form>
    );
}

// --- Main Product Manager Component ---
export default function ProductManager() {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProductData, setEditingProductData] = useState<Product | null>(null);

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [productToDelete, setProductToDelete] = useState<Product | null>(null);

    const fetchProducts = async () => {
        setIsLoading(true); setError(null);
        try {
            const response = await fetch('/api/admin/products');
            if (!response.ok) { const errData = await response.json(); throw new Error(errData.message || 'Failed to fetch products'); }
            const data: Product[] = await response.json();
            setProducts(data);
        } catch (err: any) { setError(err.message); } 
        finally { setIsLoading(false); }
    };
    useEffect(() => { fetchProducts(); }, []);

    const handleAddClick = () => { setEditingProductData(null); setIsModalOpen(true); };

    const handleEditClick = (product: Product) => { setEditingProductData(product); setIsModalOpen(true); };

    const handleModalClose = () => { setIsModalOpen(false); setEditingProductData(null); };

    const handleDeleteClick = (product: Product) => { setProductToDelete(product); setShowDeleteConfirm(true); };

    const confirmDelete = async () => {
        if (!productToDelete) return;
        setIsSubmitting(true);
        try {
            const response = await fetch(`/api/admin/products/${productToDelete.id}`, { method: 'DELETE' });
            if (!response.ok) { const errorData = await response.json(); throw new Error(errorData.message || 'Failed to delete product.'); }
            toast({ title: "Success!", description: `Product "${productToDelete.name}" deleted.` });
            fetchProducts();
        } catch (err: any) { toast({ title: "Error", description: err.message, variant: "destructive" }); }
        finally { setIsSubmitting(false); setShowDeleteConfirm(false); setProductToDelete(null); }
    };

    const handleFormSubmit = async (
        formData: ProductFormData,
        finalImageUrl?: string | null,
        finalBrochureUrl?: string | null
    ) => {
        setIsSubmitting(true);
        const isEditing = !!formData.id;
        const url = isEditing ? `/api/admin/products/${formData.id}` : '/api/admin/products';
        const method = isEditing ? 'PUT' : 'POST';

        let featuresArray: string[] = [];
        if (formData.features) {
            featuresArray = formData.features.split('\n').filter(f => f.trim() !== '');
        }

        // --- CONVERT SPECS ARRAY TO JSON OBJECT ---
        const specsObject = formData.specs
          ? Object.fromEntries(formData.specs.map(spec => [spec.key, spec.value]))
          : null;
        // ---

        let modelsToSend: any[] = [];
        if (formData.powerModels) {
          try {
            modelsToSend = formData.powerModels.map(model => ({
              id: model.id,
              name: model.name,
              power: model.power || null,
              details: (model.details && model.details.trim() !== '') ? JSON.parse(model.details) : null,
            }));
          } catch (e: any) {
            toast({ title: "Invalid JSON in Power Models", description: "Please check the JSON format for model details. Changes were not saved.", variant: "destructive" });
            setIsSubmitting(false);
            return;
          }
        }

        const dataToSend = {
            name: formData.name,
            category: formData.category,
            powerRange: formData.powerRange || null,
            description: formData.description || null,
            status: formData.status,
            imageUrl: finalImageUrl,
            brochureUrl: finalBrochureUrl,
            features: featuresArray,
            powerModels: modelsToSend,
            specs: specsObject, // <-- SEND SPECS OBJECT
        };
        
        const finalDataToSend: any = dataToSend;
        if (isEditing) {
            finalDataToSend.id = formData.id;
        }

        try {
            const response = await fetch(url, { method: method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(finalDataToSend) });
            if (!response.ok) { const errorData = await response.json(); throw new Error(errorData.message || `Failed to ${isEditing ? 'update' : 'create'} product.`); }
            toast({ title: "Success!", description: `Product ${isEditing ? 'updated' : 'created'}.` });
            handleModalClose(); fetchProducts();
        } catch (err: any) { toast({ title: "Error", description: err.message, variant: "destructive" }); }
        finally { setIsSubmitting(false); }
    };

    const editingFormData: ProductFormData | null = editingProductData ? {
        id: editingProductData.id,
        name: editingProductData.name,
        category: editingProductData.category,
        powerRange: editingProductData.powerRange,
        description: editingProductData.description,
        status: editingProductData.status,
        imageUrl: editingProductData.imageUrl,
        brochureUrl: editingProductData.brochureUrl,
        features: editingProductData.features ? editingProductData.features.join('\n') : null,
        // --- CONVERT SPECS OBJECT BACK TO ARRAY FOR FORM ---
        specs: editingProductData.specs && typeof editingProductData.specs === 'object'
          ? Object.entries(editingProductData.specs).map(([key, value]) => ({ key, value: String(value) }))
          : [],
        // ---
        powerModels: editingProductData.powerModels ? editingProductData.powerModels.map(model => ({
          id: model.id,
          name: model.name,
          power: model.power,
          details: model.details ? JSON.stringify(model.details, null, 2) : '',
        })) : [],
    } : null;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-mono font-bold">Manage Products</h2>
                <Button onClick={handleAddClick} className="flex items-center gap-2"><Plus className="w-4 h-4" /> Add Product</Button>
            </div>
            {isLoading && <div className="flex justify-center items-center py-12"><Loader2 className="w-8 h-8 animate-spin text-muted-foreground" /><p className="ml-2 text-muted-foreground">Loading products...</p></div>}
            {error && !isLoading && <div className="flex justify-center items-center py-12 text-destructive"><AlertCircle className="w-6 h-6 mr-2" /><p>Error: {error}</p><Button variant="outline" size="sm" onClick={fetchProducts} className="ml-4">Retry</Button></div>}

            {!isLoading && !error && (
                <div className="overflow-x-auto border rounded-lg">
                    <Table>
                        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Category</TableHead><TableHead>Power Range</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {products.length === 0 ? ( <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No products found.</TableCell></TableRow> )
                             : ( products.map((product) => (
                                    <TableRow key={product.id}>
                                        <TableCell className="font-medium">{product.name}</TableCell>
                                        <TableCell>{product.category}</TableCell>
                                        <TableCell>{product.powerRange || 'N/A'}</TableCell>
                                        <TableCell><Badge variant={product.status === 'active' ? 'default' : product.status === 'draft' ? 'secondary' : 'outline'} className={product.status === 'active' ? 'bg-green-600 hover:bg-green-700' : product.status === 'archived' ? 'bg-gray-500 hover:bg-gray-600' : ''}>{product.status}</Badge></TableCell>
                                        <TableCell className="text-right space-x-1">
                                            <Button variant="ghost" size="icon-sm" onClick={() => handleEditClick(product)} title="Edit"><Edit2 className="w-4 h-4" /></Button>
                                            <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDeleteClick(product)} title="Delete"><Trash2 className="w-4 h-4" /></Button>
                                        </TableCell>
                                    </TableRow>
                            )))}
                        </TableBody>
                    </Table>
                </div>
            )}

            <Dialog open={isModalOpen} onOpenChange={(open) => { if (!open) handleModalClose(); else setIsModalOpen(true); }}>
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader><DialogTitle>{editingFormData?.id ? 'Edit Product' : 'Add New Product'}</DialogTitle></DialogHeader>
                    <ProductForm product={editingFormData} onSubmit={handleFormSubmit} onCancel={handleModalClose} isLoading={isSubmitting} />
                </DialogContent>
            </Dialog>

             <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
                <AlertDialogContent>
                    <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>Delete "{productToDelete?.name}"? This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setProductToDelete(null)} disabled={isSubmitting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} disabled={isSubmitting} className="bg-destructive hover:bg-destructive/90">{isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null} Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
} 