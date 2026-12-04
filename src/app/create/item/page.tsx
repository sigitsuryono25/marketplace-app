"use client";

import React, { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ImagePlus,
  Mail,
  MapPin,
  Tag,
  Trash2,
} from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { useMarketplace } from "@/lib/marketplace-store";
import { cn, formatPrice } from "@/lib/utils";

function CreateItemForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "Electronics";

  const { addListing } = useMarketplace();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(
    CATEGORIES.some((c) => c.name === initialCategory)
      ? initialCategory
      : "Electronics"
  );
  const [location, setLocation] = useState("Palo Alto, CA");
  const [sellerEmail, setSellerEmail] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        image: "Please upload an image file (JPG, PNG, WEBP).",
      }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: "Image must be smaller than 5MB.",
      }));
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
      setErrors((prev) => {
        const next = { ...prev };
        delete next.image;
        return next;
      });
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) nextErrors.title = "Title is required.";
    if (price === "" || Number.isNaN(Number(price)) || Number(price) < 0) {
      nextErrors.price = "Enter a valid price (0 for Free).";
    }
    if (!sellerEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sellerEmail)) {
      nextErrors.sellerEmail = "Enter a valid seller email.";
    }
    if (!imageFile) {
      nextErrors.image = "Please add a photo of your item.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (!validate() || !imageFile) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("file", imageFile);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !uploadData.url) {
        throw new Error(uploadData.error || "Failed to upload photo");
      }

      const created = await addListing({
        title,
        description,
        price: Number(price),
        category,
        seller_email: sellerEmail,
        image_url: uploadData.url as string,
        location,
      });

      router.push(`/item/${created.id}`);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to publish listing"
      );
      setIsSubmitting(false);
    }
  };

  const numericPrice = price === "" ? 0 : Number(price) || 0;

  return (
    <div className="flex-1 flex flex-col lg:flex-row bg-[#f0f2f5]">
      {/* Left Form Panel */}
      <div className="w-full lg:w-[400px] xl:w-[430px] shrink-0 bg-white border-r border-[#dadde1] p-5 sm:p-6 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#65676b] hover:text-[#050505]"
          >
            <ArrowLeft className="h-4 w-4" />
            Change type
          </Link>
          <span className="text-[12px] font-medium px-2.5 py-0.5 rounded-full bg-[#e7f3ff] text-[#1877f2]">
            Item for sale
          </span>
        </div>

        <h1 className="text-[22px] font-bold text-[#050505] mb-5">
          Create new listing
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Photo Upload */}
          <div>
            <label className="block text-[13px] font-semibold text-[#050505] mb-1.5">
              Photo <span className="text-red-500">*</span>
            </label>

            {imagePreview ? (
              <div className="relative rounded-xl overflow-hidden border border-[#dadde1] aspect-video bg-[#f0f2f5]">
                <img
                  src={imagePreview}
                  alt="Listing preview"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview(null);
                    setImageFile(null);
                  }}
                  className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-black/65 hover:bg-black/80 text-white flex items-center justify-center transition-colors"
                  aria-label="Remove photo"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-colors flex flex-col items-center justify-center gap-2",
                  isDragging
                    ? "border-[#1877f2] bg-[#e7f3ff]"
                    : "border-[#dadde1] hover:border-[#1877f2]/60 hover:bg-[#f7f8fa]"
                )}
              >
                <div className="h-11 w-11 rounded-full bg-[#e4e6eb] flex items-center justify-center text-[#050505]">
                  <ImagePlus className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[14px] font-semibold text-[#050505]">
                    Add photo
                  </p>
                  <p className="text-[12px] text-[#65676b]">
                    or drag and drop (JPG, PNG up to 5MB)
                  </p>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
            />
            {errors.image && (
              <p className="text-[12px] text-red-600 mt-1">{errors.image}</p>
            )}
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="title"
              className="block text-[13px] font-semibold text-[#050505] mb-1"
            >
              Title <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What are you selling?"
              className="w-full h-11 px-3.5 rounded-lg border border-[#dadde1] bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-[#1877f2]/30 focus:border-[#1877f2]"
            />
            {errors.title && (
              <p className="text-[12px] text-red-600 mt-1">{errors.title}</p>
            )}
          </div>

          {/* Price */}
          <div>
            <label
              htmlFor="price"
              className="block text-[13px] font-semibold text-[#050505] mb-1"
            >
              Price (USD) <span className="text-red-500">*</span>
            </label>
            <input
              id="price"
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0 for Free"
              className="w-full h-11 px-3.5 rounded-lg border border-[#dadde1] bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-[#1877f2]/30 focus:border-[#1877f2]"
            />
            {errors.price && (
              <p className="text-[12px] text-red-600 mt-1">{errors.price}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="category"
              className="block text-[13px] font-semibold text-[#050505] mb-1"
            >
              Category <span className="text-red-500">*</span>
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-[#dadde1] bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-[#1877f2]/30 focus:border-[#1877f2]"
            >
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Location */}
          <div>
            <label
              htmlFor="location"
              className="block text-[13px] font-semibold text-[#050505] mb-1"
            >
              Location
            </label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Palo Alto, CA"
              className="w-full h-11 px-3.5 rounded-lg border border-[#dadde1] bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-[#1877f2]/30 focus:border-[#1877f2]"
            />
          </div>

          {/* Seller Email */}
          <div>
            <label
              htmlFor="sellerEmail"
              className="block text-[13px] font-semibold text-[#050505] mb-1"
            >
              Seller Email <span className="text-red-500">*</span>
            </label>
            <input
              id="sellerEmail"
              type="email"
              value={sellerEmail}
              onChange={(e) => setSellerEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full h-11 px-3.5 rounded-lg border border-[#dadde1] bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-[#1877f2]/30 focus:border-[#1877f2]"
            />
            {errors.sellerEmail && (
              <p className="text-[12px] text-red-600 mt-1">
                {errors.sellerEmail}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="block text-[13px] font-semibold text-[#050505] mb-1"
            >
              Description
            </label>
            <textarea
              id="description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe condition, dimensions, pickup details..."
              className="w-full p-3.5 rounded-lg border border-[#dadde1] bg-white text-[15px] focus:outline-none focus:ring-2 focus:ring-[#1877f2]/30 focus:border-[#1877f2] resize-none"
            />
          </div>

          {submitError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-[13px] text-red-700">
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 rounded-lg bg-[#1877f2] hover:bg-[#166fe5] disabled:opacity-60 text-white font-semibold text-[15px] flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
          >
            <CheckCircle2 className="h-4.5 w-4.5" />
            <span>{isSubmitting ? "Publishing..." : "Publish Listing"}</span>
          </button>
        </form>
      </div>

      {/* Right Live Preview Panel */}
      <div className="flex-1 p-5 sm:p-8 flex flex-col items-center justify-start">
        <div className="w-full max-w-4xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[14px] font-semibold text-[#65676b] uppercase tracking-wider">
              Live Preview
            </span>
          </div>

          <div className="bg-white rounded-xl border border-[#dadde1] shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
            {/* Preview Image */}
            <div className="md:col-span-7 bg-[#1c1e21] min-h-[300px] md:min-h-[460px] flex items-center justify-center">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="max-h-[460px] w-full object-contain"
                />
              ) : (
                <div className="text-center text-[#b0b3b8] p-8">
                  <ImagePlus className="h-12 w-12 mx-auto mb-2 opacity-60" />
                  <p className="text-[15px] font-medium">
                    Your listing preview will appear here
                  </p>
                  <p className="text-[13px] opacity-75 mt-1">
                    Upload a photo on the left to see it live
                  </p>
                </div>
              )}
            </div>

            {/* Preview Details */}
            <div className="md:col-span-5 p-5 sm:p-6 flex flex-col justify-between border-t md:border-t-0 md:border-l border-[#dadde1]">
              <div>
                <h2 className="text-[22px] font-bold text-[#050505] break-words">
                  {title.trim() || "Item Title"}
                </h2>
                <div className="text-[20px] font-bold text-[#050505] mt-1">
                  {price === "" ? "$0" : formatPrice(numericPrice)}
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-3 text-[13px] text-[#65676b]">
                  <span className="inline-flex items-center gap-1 bg-[#f0f2f5] px-2.5 py-1 rounded-full font-medium text-[#050505]">
                    <Tag className="h-3.5 w-3.5 text-[#1877f2]" />
                    {category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {location.trim() || "Palo Alto, CA"}
                  </span>
                </div>

                <div className="my-4 border-t border-[#dadde1]" />

                <h3 className="text-[15px] font-semibold text-[#050505] mb-1.5">
                  Details
                </h3>
                <p className="text-[14px] text-[#050505] whitespace-pre-line leading-relaxed">
                  {description.trim() ||
                    "Description will appear here as you type."}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#dadde1]">
                <div className="text-[13px] font-semibold text-[#050505] mb-1">
                  Seller Information
                </div>
                <div className="flex items-center gap-2 text-[13px] text-[#65676b]">
                  <Mail className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {sellerEmail.trim() || "seller@example.com"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CreateItemPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center p-8 text-[#65676b]">
          Loading listing form...
        </div>
      }
    >
      <CreateItemForm />
    </Suspense>
  );
}
