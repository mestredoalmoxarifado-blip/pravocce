'use client'
import React from 'react'

function readStorage() {
  try {
    return JSON.parse(localStorage.getItem('pv_media') || '[]')
  } catch { return [] }
}

export default function Gallery({ user, onLogout }: { user: any, onLogout: () => void }) {
  const [items, setItems] = React.useState(() => readStorage())
  const [caption, setCaption] = React.useState('')
  const [mediaFile, setMediaFile] = React.useState<File | null>(null)
  const [coverFile, setCoverFile] = React.useState<File | null>(null)
  const [modalOpen, setModalOpen] = React.useState(false)

  React.useEffect(() => {
    localStorage.setItem('pv_media', JSON.stringify(items))
  }, [items])

  const handleAdd = async () => {
    if (!mediaFile) return alert('Escolha um arquivo de mídia (imagem, áudio ou vídeo)')
    const validTypes = ['image/', 'audio/', 'video/']
    if (!validTypes.some(t => mediaFile.type.startsWith(t))) return alert('Tipo de arquivo não suportado')
    if (mediaFile.size > 50 * 1024 * 1024) return alert('Arquivo muito grande (máx 50MB)')

    if (mediaFile.type.startsWith('audio/') && !coverFile) return alert('Para áudios, por favor envie também uma imagem de capa.')

    const read = (file: File) => new Promise<string>((res, rej) => {
      const reader = new FileReader()
      reader.onload = () => res(reader.result as string)
      reader.onerror = rej
      reader.readAsDataURL(file)
    })

    try {
      const mediaSrc = await read(mediaFile)
      let coverSrc = null
      if (coverFile) coverSrc = await read(coverFile)

      const next = [{ src: mediaSrc, cover: coverSrc, caption, id: Date.now(), author: user.user, type: mediaFile.type }, ...items]
      setItems(next)
      setCaption('')
      setMediaFile(null)
      setCoverFile(null)
      setModalOpen(false)
    } catch (e) {
      alert('Erro ao processar arquivo')
    }
  }

  const handleDelete = (id: number) => {
    const item = items.find(i => i.id === id)
    if (!item) return
    if (item.author !== user.user) return alert('Sem permissão para remover este item')
    setItems(items.filter(i => i.id !== id))
  }

  const initials = (u: string) => u ? u.slice(0,1).toUpperCase() : '?'

  return (
    <div className="gallery-root">
      <header className="topbar">
        <div className="logoWrap"><img src="/pngpv.png" alt="logo" /></div>
        <div className="profileRight">
          <div style={{textAlign:'right',marginRight:8}}><div style={{fontSize:13,color:'var(--subtext)'}}>Olá,</div><strong style={{fontSize:15}}>{user.user}</strong><div style={{fontSize:13,color:'var(--subtext)'}}><button onClick={onLogout} className="btnSmall">Sair</button></div></div>
          <div className="avatar" title={user.user}>{initials(user.user)}</div>
        </div>
      </header>

      <div className="panel">
        <main className="grid" style={{marginTop:8}}>
          {items.length === 0 && <p style={{padding:18,color:'var(--subtext)'}}>Nenhuma mídia ainda — use o botão + para adicionar lembranças.</p>}
          {items.map(it => (
            <article key={it.id} className="card" tabIndex={0}>
              <div className="mediaWrap">
                {it.type.startsWith('image/') && <img src={it.src} alt={it.caption} />}
                {it.type.startsWith('video/') && (
                  <video controls src={it.src} style={{width:'100%',height:'100%',objectFit:'cover'}} />
                )}
                {it.type.startsWith('audio/') && it.cover && (
                  <div style={{width:'100%',height:'100%',position:'relative'}}>
                    <img src={it.cover} alt={it.caption} style={{width:'100%',height:'100%',objectFit:'cover'}} />
                    <div style={{position:'absolute',left:12,bottom:12,right:12,display:'flex',alignItems:'center',gap:8,background:'rgba(0,0,0,0.35)',padding:8,borderRadius:8}}>
                      <audio controls src={it.src} style={{width:'100%'}} />
                    </div>
                  </div>
                )}
              </div>
              <div className="caption">
                <p>{it.caption}</p>
                <div className="meta"><span>por {it.author}</span><span>{it.author === user.user && <button className="btnSmall" onClick={()=>handleDelete(it.id)}>Remover</button>}</span></div>
              </div>
            </article>
          ))}
        </main>
      </div>

      <button className="fab" onClick={()=>setModalOpen(true)}>+</button>

      {modalOpen && (
        <div className="modalBack" onClick={()=>setModalOpen(false)}>
          <div className="modal" onClick={(e)=>e.stopPropagation()}>
            <h3>Adicionar mídia</h3>
            <div style={{marginTop:12}}>
              <div className="uploaderRow">
                <div style={{display:'flex',flexDirection:'column',gap:8,width:'100%'}}>
                  <label style={{fontSize:13,color:'var(--subtext)'}}>Arquivo de mídia (imagem / áudio / vídeo)</label>
                  <input type="file" accept="image/*,audio/*,video/*" onChange={e=>setMediaFile(e.target.files?e.target.files[0]:null)} />
                  <label style={{fontSize:13,color:'var(--subtext)'}}>Imagem de capa (recomendada para áudios)</label>
                  <input type="file" accept="image/*" onChange={e=>setCoverFile(e.target.files?e.target.files[0]:null)} className="coverInput" />
                  <input type="text" placeholder="Legenda..." value={caption} onChange={e=>setCaption(e.target.value)} style={{marginTop:8,padding:10,borderRadius:8,border:'1px solid rgba(255,255,255,0.04)',background:'rgba(255,255,255,0.02)',color:'var(--text)'}} />
                  <div style={{display:'flex',gap:8,marginTop:8}}>
                    <button className="btnSmall" onClick={handleAdd}>Enviar</button>
                    <button className="btnSmall" onClick={()=>{setModalOpen(false); setMediaFile(null); setCoverFile(null)}}>Cancelar</button>
                  </div>
                </div>
              </div>
              <p style={{marginTop:10,color:'var(--subtext)'}}>Máx 50MB. Para áudios, recomendamos enviar uma imagem de capa (será exibida junto ao áudio).</p>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
