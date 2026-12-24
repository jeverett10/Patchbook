<script>
async function saveFile(filename,blob){
 if(window.claude){if(typeof window.claude.use!=='function')throw new Error('this view cannot save files');const dl=await window.claude.use('downloads');if(!dl)throw new Error('downloads not available');await dl.save({filename,data:blob});return}
 const a=el('a',{href:URL.createObjectURL(blob),download:filename});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
render();
</script>
