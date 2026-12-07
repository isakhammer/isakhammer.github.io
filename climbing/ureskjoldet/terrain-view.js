(() => {
  const surface = document.querySelector('#surface');
  const frame = document.querySelector('#cloud-window');
  const terrain = document.querySelector('#terrain-mode');
  const points = document.querySelector('#cloud-mode');
  const reset = document.querySelector('#reset-view');
  const note = document.querySelector('#model-note');
  const terrainNote = note.textContent;
  const camera = {eye: {x: 1.75, y: 0.47, z: 0.85}, up: {x: 0, y: 0, z: 1}};
  let rendering;

  async function draw() {
    if (!window.Plotly) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'plotly.min.js';
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
      });
    }
    const response = await fetch('terreng.json');
    if (!response.ok) throw new Error('Mangler høydedata');
    const heights = await response.json();
    const axis = heights.map((_, i) => -74 + 2 * i);
    const mesh = {
      type: 'surface', x: axis, y: axis, z: heights, connectgaps: false,
      colorscale: [[0,'#285269'],[0.35,'#548685'],[0.65,'#9ca782'],[1,'#ecd9b3']],
      showscale: false, contours: {z: {show: true, start: 100, end: 270, size: 10, color: '#375257', usecolormap: false}},
      hovertemplate: 'Øst %{x} m · nord %{y} m<br>Høyde %{z:.1f} m<extra></extra>'
    };
    const marker = {type: 'scatter3d', mode: 'markers', x: [0], y: [0], z: [heights[37][37]],
      marker: {size: 5, color: '#ff8e65'}, hovertemplate: 'Oppgitt posisjon · %{z:.1f} m<extra></extra>'};
    await Plotly.newPlot(surface, [mesh, marker], {
      paper_bgcolor: '#102527', font: {color: '#e1eadf'}, margin: {l: 0,r: 0,b: 0,t: 0},
      scene: {camera, aspectmode: 'data', xaxis: {title: {text: 'Øst (m)'}},
        yaxis: {title: {text: 'Nord (m)'}}, zaxis: {title: {text: 'Høyde (m)'}}}
    }, {responsive: true, displaylogo: false, displayModeBar: false, scrollZoom: true});
  }
  function showTerrain() {
    rendering ??= draw().catch(() => {
      rendering = null;
      surface.textContent = '3D-flaten kunne ikke lastes. Høydekartet finnes like over.';
    });
    return rendering;
  }
  function select(cloud) {
    surface.hidden = cloud;
    frame.hidden = !cloud;
    reset.hidden = cloud;
    terrain.setAttribute('aria-pressed', String(!cloud));
    points.setAttribute('aria-pressed', String(cloud));
    note.textContent = cloud ? 'Bruk måleverktøyet for å lese av avstander mellom laserpunkter.' : terrainNote;
    if (cloud && !frame.hasAttribute('src')) frame.src = 'lidar.html';
    if (!cloud) showTerrain().then(() => { if (surface.data) Plotly.Plots.resize(surface); });
  }
  points.onclick = () => select(true);
  terrain.onclick = () => select(false);
  reset.onclick = () => { if (surface.data) Plotly.relayout(surface, {'scene.camera': camera}); };
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      showTerrain();
    }
  });
  observer.observe(surface);
})();
