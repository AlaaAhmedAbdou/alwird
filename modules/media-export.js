export async function exportTreePng(source){
  const svg = source.cloneNode(true);
  svg.setAttribute("width", "840");
  svg.setAttribute("height", "1120");
  let url;
  try{
    const image = svg.querySelector("image");
    if(image){
      try{
        const response = await fetch(image.getAttribute("href"));
        if(!response.ok) throw new Error("Tree background unavailable");
        const bytes = new Uint8Array(await response.arrayBuffer());
        image.setAttribute("href", "data:image/webp;base64," + btoa(Array.from(bytes, n => String.fromCharCode(n)).join("")));
      }catch(e){ image.remove(); }
    }
    url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], {type:"image/svg+xml;charset=utf-8"}));
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 840;
    canvas.height = 1120;
    canvas.getContext("2d").drawImage(img, 0, 0);
    const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if(!png) throw new Error("Tree image unavailable");
    return png;
  }finally{
    if(url) URL.revokeObjectURL(url);
  }
}

export async function shrinkImageFile(file, maxBytes){
  const url = URL.createObjectURL(file);
  try{
    const img = new Image();
    img.src = url;
    await img.decode();
    let scale = Math.min(1, 1200 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const cx = c.getContext("2d");
    const format = c.toDataURL("image/webp").startsWith("data:image/webp;") ? "image/webp" : "image/jpeg";
    for(let attempt = 0; attempt < 5; attempt++){
      c.width = Math.max(1, Math.round(img.naturalWidth * scale));
      c.height = Math.max(1, Math.round(img.naturalHeight * scale));
      if(format === "image/jpeg"){
        cx.fillStyle = "#fff";
        cx.fillRect(0, 0, c.width, c.height);
      }
      cx.drawImage(img, 0, 0, c.width, c.height);
      for(const quality of [0.82, 0.68, 0.54]){
        const blob = await new Promise(resolve => c.toBlob(resolve, format, quality));
        if(blob?.size && blob.size <= maxBytes){
          return await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        }
      }
      scale *= 0.72;
    }
    return null;
  }finally{
    URL.revokeObjectURL(url);
  }
}
