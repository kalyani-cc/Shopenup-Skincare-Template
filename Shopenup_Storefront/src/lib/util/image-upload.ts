import { getCompleteHeaders } from "@lib/shopenup/cookies"
import { sdk } from "@lib/config"

interface UploadedFile {
  id: string
  url: string
  key: string
}

/**
 * Compress an image file before upload
 */
export const compressImage = (file: File, maxWidth: 1920, quality: 0.8): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = (event) => {
      const img = new Image()
      img.src = event.target?.result as string
      img.onload = () => {
        const canvas = document.createElement("canvas")
        let width = img.width
        let height = img.height

        // Calculate new dimensions
        if (width > maxWidth) {
          height = (height * maxWidth) / width
          width = maxWidth
        }

        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext("2d")
        if (!ctx) {
          reject(new Error("Could not get canvas context"))
          return
        }

        ctx.drawImage(img, 0, 0, width, height)
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob)
            } else {
              reject(new Error("Failed to compress image"))
            }
          },
          "image/jpeg",
          quality
        )
      }
      img.onerror = () => reject(new Error("Failed to load image"))
    }
    reader.onerror = () => reject(new Error("Failed to read file"))
  })
}

/**
 * Upload a single image file
 */
export const uploadImage = async (file: File): Promise<UploadedFile> => {
  try {
    // Compress image before upload
    const compressedBlob = await compressImage(file, 1920, 0.8)
    const compressedFile = new File([compressedBlob], file.name, {
      type: "image/jpeg",
      lastModified: Date.now(),
    })

    const headers = await getCompleteHeaders()
    // Remove Content-Type header to let browser set it with boundary for FormData
    const { "Content-Type": _, ...headersWithoutContentType } = headers as any

    const formData = new FormData()
    formData.append("file", compressedFile)
    const API_BASE_URL = process.env.NEXT_PUBLIC_SHOPENUP_BACKEND_URL || '';
    // Use SDK base URL or fallback
    const backendUrl = (sdk as any).baseUrl || (typeof window !== 'undefined' ? window.location.origin.replace(':3000', ':9000') : 'http://localhost:9000')
    const response = await fetch(`${API_BASE_URL}/store/uploads`, {
      method: "POST",
      headers: {
        ...headersWithoutContentType,
        // Don't set Content-Type - browser will set it with boundary
      },
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        `Upload failed: ${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`
      )
    }

    const data = await response.json()
    
    if (!data.files || data.files.length === 0) {
      throw new Error("No files returned from upload")
    }

    const uploadedFile = data.files[0]
    
    // Normalize URL to include /static/ path if missing
    let imageUrl = uploadedFile.url
    if (imageUrl && !imageUrl.includes('/static/')) {
      // Extract filename from URL
      const filename = imageUrl.split('/').pop() || imageUrl.split('\\').pop()
      if (filename) {
        // Construct proper URL with /static/ path
        const backendUrl = (sdk as any).baseUrl || (typeof window !== 'undefined' ? window.location.origin.replace(':3000', ':9000') : 'http://localhost:9000')
        imageUrl = `${API_BASE_URL}/static/${filename}`
      }
    }
    
    return {
      ...uploadedFile,
      url: imageUrl,
    }
  } catch (error: any) {
    console.error("Failed to upload image:", error)
    throw error
  }
}

/**
 * Upload multiple image files
 */
export const uploadImages = async (files: File[]): Promise<UploadedFile[]> => {
  const uploadPromises = files.map((file) => uploadImage(file))
  return Promise.all(uploadPromises)
}
