'use client'

import { useState, useRef } from 'react'

export default function Home() {
  const [image, setImage] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [duration, setDuration] = useState(5)
  const [fps, setFps] = useState(30)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setImage(event.target?.result as string)
        setVideoUrl(null)
      }
      reader.readAsDataURL(file)
    }
  }

  const generateVideo = async () => {
    if (!image || !canvasRef.current) return

    setIsGenerating(true)
    setVideoUrl(null)

    const img = new Image()
    img.src = image

    img.onload = async () => {
      const canvas = canvasRef.current!
      const ctx = canvas.getContext('2d')!

      canvas.width = img.width
      canvas.height = img.height

      const stream = canvas.captureStream(fps)
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
        videoBitsPerSecond: 5000000
      })

      const chunks: Blob[] = []
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' })
        const url = URL.createObjectURL(blob)
        setVideoUrl(url)
        setIsGenerating(false)
      }

      mediaRecorder.start()

      const totalFrames = duration * fps
      const frameDelay = 1000 / fps

      for (let i = 0; i < totalFrames; i++) {
        await new Promise(resolve => setTimeout(resolve, frameDelay))

        const zoom = 1 + (i * 0.002)
        const newWidth = img.width * zoom
        const newHeight = img.height * zoom

        const startX = (newWidth - img.width) / 2
        const startY = (newHeight - img.height) / 2

        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(
          img,
          -startX,
          -startY,
          newWidth,
          newHeight
        )
      }

      mediaRecorder.stop()
    }
  }

  const downloadVideo = () => {
    if (!videoUrl) return

    const a = document.createElement('a')
    a.href = videoUrl
    a.download = 'output_video.webm'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '40px 20px',
      direction: 'rtl'
    }}>
      <div style={{
        maxWidth: '900px',
        margin: '0 auto',
        background: 'white',
        borderRadius: '20px',
        padding: '40px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <h1 style={{
          fontSize: '2.5rem',
          marginBottom: '10px',
          color: '#333',
          textAlign: 'center'
        }}>
          تحويل الصورة إلى فيديو بحركة زووم
        </h1>
        <p style={{
          textAlign: 'center',
          color: '#666',
          marginBottom: '40px',
          fontSize: '1.1rem'
        }}>
          ارفع صورة وأنشئ فيديو مع حركة تكبير سلسة
        </p>

        <div style={{ marginBottom: '30px' }}>
          <label style={{
            display: 'block',
            marginBottom: '10px',
            fontWeight: 'bold',
            color: '#555'
          }}>
            اختر صورة:
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{
              width: '100%',
              padding: '15px',
              border: '2px dashed #667eea',
              borderRadius: '10px',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          />
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '20px',
          marginBottom: '30px'
        }}>
          <div>
            <label style={{
              display: 'block',
              marginBottom: '10px',
              fontWeight: 'bold',
              color: '#555'
            }}>
              المدة (ثواني):
            </label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              min="1"
              max="30"
              style={{
                width: '100%',
                padding: '12px',
                border: '2px solid #ddd',
                borderRadius: '8px',
                fontSize: '1rem'
              }}
            />
          </div>
          <div>
            <label style={{
              display: 'block',
              marginBottom: '10px',
              fontWeight: 'bold',
              color: '#555'
            }}>
              الإطارات في الثانية:
            </label>
            <input
              type="number"
              value={fps}
              onChange={(e) => setFps(Number(e.target.value))}
              min="15"
              max="60"
              style={{
                width: '100%',
                padding: '12px',
                border: '2px solid #ddd',
                borderRadius: '8px',
                fontSize: '1rem'
              }}
            />
          </div>
        </div>

        {image && (
          <div style={{ marginBottom: '30px', textAlign: 'center' }}>
            <img
              src={image}
              alt="Preview"
              style={{
                maxWidth: '100%',
                maxHeight: '400px',
                borderRadius: '10px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
              }}
            />
          </div>
        )}

        <button
          onClick={generateVideo}
          disabled={!image || isGenerating}
          style={{
            width: '100%',
            padding: '18px',
            background: image && !isGenerating ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#ccc',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontSize: '1.2rem',
            fontWeight: 'bold',
            cursor: image && !isGenerating ? 'pointer' : 'not-allowed',
            marginBottom: '20px',
            transition: 'transform 0.2s',
          }}
          onMouseEnter={(e) => {
            if (image && !isGenerating) {
              e.currentTarget.style.transform = 'scale(1.02)'
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)'
          }}
        >
          {isGenerating ? 'جاري إنشاء الفيديو...' : 'إنشاء الفيديو'}
        </button>

        {videoUrl && (
          <div style={{
            background: '#f8f9fa',
            padding: '30px',
            borderRadius: '10px',
            textAlign: 'center'
          }}>
            <h3 style={{ color: '#333', marginBottom: '20px' }}>معاينة الفيديو:</h3>
            <video
              controls
              src={videoUrl}
              style={{
                width: '100%',
                maxHeight: '500px',
                borderRadius: '10px',
                marginBottom: '20px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
              }}
            />
            <button
              onClick={downloadVideo}
              style={{
                padding: '15px 40px',
                background: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'background 0.3s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#218838'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#28a745'
              }}
            >
              تحميل الفيديو
            </button>
          </div>
        )}

        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  )
}
