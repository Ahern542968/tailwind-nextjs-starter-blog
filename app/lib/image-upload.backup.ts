// lib/image-upload.ts
export const uploadImage = async (file: File): Promise<string> => {
  // 创建FormData对象
  const formData = new FormData()
  formData.append('file', file)

  try {
    // 调用图片上传API
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      throw new Error('上传图片失败')
    }

    const data = await response.json()
    return data.url
  } catch (error) {
    console.error('上传图片失败:', error)
    throw error
  }
}
