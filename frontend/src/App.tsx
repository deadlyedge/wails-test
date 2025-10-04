import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { OnFileDrop, OnFileDropOff } from "../wailsjs/runtime"
import { ReadFile, ToBlackAndWhite } from "../wailsjs/go/main/App"

function App() {
  const [base64Image, setBase64Image] = useState<string | null>(null)
  const [imagePath, setImagePath] = useState<string>("")
  const [transformedImage, setTransformedImage] = useState<string | null>(null)

  // 注册并处理文件拖放事件：使用 async/await 提高可读性，捕获并记录错误
  useEffect(() => {
    const handleFileDrop = async (x: number, y: number, paths: string[]) => {
      console.log("File dropped at:", x, y, paths)
      const path = paths?.[0]
      if (!path) return

      // 记录路径并读取原图（base64）
      setImagePath(path)
      try {
        const data = await ReadFile(path)
        console.log("ReadFile:", data)
        setBase64Image(data)
      } catch (err) {
        console.error("Failed to read dropped file:", err)
      }
    }

    // 注册到 Wails 运行时
    OnFileDrop(handleFileDrop, true)

    // 组件卸载时取消监听
    return () => {
      OnFileDropOff()
    }
  }, [])

  // 当 imagePath 更新时：调用后端进行黑白转换，然后读取转换后的文件（base64）
  useEffect(() => {
    if (!imagePath) return

    let mounted = true

    const transformAndLoad = async () => {
      try {
        const transformedPath = await ToBlackAndWhite(imagePath)
        console.log("ToBlackAndWhite returned:", transformedPath)
        if (!transformedPath || !mounted) return

        const data = await ReadFile(transformedPath)
        console.log("ReadFile (transformed):", data)
        if (mounted) {
          setTransformedImage(data)
        }
      } catch (err) {
        console.error("Failed to transform or read image:", err)
      }
    }

    transformAndLoad()

    return () => {
      mounted = false
    }
  }, [imagePath])

  return (
    <div className='flex flex-col h-dvh p-4 gap-4'>
      <div className='flex flex-row h-1/2 w-full gap-4'>
        <div
          className='border rounded overflow-hidden w-1/2'
          style={{ "--wails-drop-target": "drop" } as React.CSSProperties}>
          {base64Image && (
            <img
              src={`data:image/png;base64,${base64Image}`}
              alt='Base64 Image'
              className='w-full h-full object-contain'
            />
          )}
        </div>
        <div className='border rounded overflow-hidden w-1/2'>
          {transformedImage && (
            <img
              src={`data:image/png;base64,${transformedImage}`}
              alt='Transformed Image'
              className='w-full h-full object-contain'
            />
          )}
          {!transformedImage && (
            <div className='w-full h-full flex items-center justify-center'>
              Transformed Image
            </div>
          )}
        </div>
      </div>
      <Button>Transform Image</Button>
    </div>
  )
}

export default App
