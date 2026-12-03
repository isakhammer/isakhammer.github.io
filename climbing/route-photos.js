// The report pages already link to the original files; enhance those links on demand.
(() => {
  const viewer = document.createElement("dialog");
  viewer.className = "route-viewer";
  viewer.setAttribute("aria-label", "Rutebilde i full oppløsning");
  viewer.innerHTML = '<div class="rv-tools"><button data-fit>Tilpass</button><button data-less aria-label="Zoom ut">−</button><output></output><button data-more aria-label="Zoom inn">+</button><button data-full>1:1</button><a target="_blank" rel="noopener">Åpne original</a><button data-close>Lukk</button></div><div class="rv-scroll" tabindex="0" aria-label="Forstørret bilde"><img alt=""></div>';
  document.body.append(viewer);
  const frame = viewer.querySelector(".rv-scroll"), photo = frame.firstElementChild;
  let scale = 1, pointer = null;
  function resize(value) {
    if (!photo.naturalWidth) return;
    const fit = Math.min(1, frame.clientWidth/photo.naturalWidth, frame.clientHeight/photo.naturalHeight);
    const before = photo.getBoundingClientRect(), box = frame.getBoundingClientRect();
    const centerX = (box.left+frame.clientWidth/2-before.left)/(before.width || 1);
    const centerY = (box.top+frame.clientHeight/2-before.top)/(before.height || 1);
    scale = Math.max(fit, Math.min(4, value ?? fit));
    photo.style.width = Math.round(photo.naturalWidth*scale)+"px";
    frame.scrollLeft = centerX*photo.offsetWidth-frame.clientWidth/2;
    frame.scrollTop = centerY*photo.offsetHeight-frame.clientHeight/2;
    viewer.querySelector("output").textContent = Math.round(scale*100)+" %";
  }
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || !/\.jpe?g$/i.test(link.pathname) || !link.closest("main, #report") || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    photo.alt = link.querySelector("img")?.alt || "Rutebilde";
    viewer.querySelector("a").href = link.href;
    photo.onload = () => resize();
    viewer.showModal();
    photo.src = link.href;
    if (photo.complete) resize();
  });
  viewer.querySelector("[data-fit]").onclick = () => resize();
  viewer.querySelector("[data-full]").onclick = () => resize(1);
  viewer.querySelector("[data-more]").onclick = () => resize(scale*1.6);
  viewer.querySelector("[data-less]").onclick = () => resize(scale/1.6);
  viewer.querySelector("[data-close]").onclick = () => viewer.close();
  frame.onpointerdown = e => {
    if (e.pointerType !== "mouse" || e.button!==0) return;
    frame.setPointerCapture(e.pointerId);
    pointer = [e.clientX,e.clientY,frame.scrollLeft,frame.scrollTop];
  };
  frame.onpointermove = e => {
    if (!pointer) return;
    frame.scrollTo(pointer[2]+pointer[0]-e.clientX,pointer[3]+pointer[1]-e.clientY);
  };
  frame.onlostpointercapture = () => {pointer=null;};
})();
