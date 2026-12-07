(() => {
  const surface = document.querySelector('#surface');
  const frame = document.querySelector('#cloud-window');
  const terrain = document.querySelector('#terrain-mode');
  const points = document.querySelector('#cloud-mode');
  const reset = document.querySelector('#reset-view');
  const note = document.querySelector('#model-note');
  const terrainNote = note.textContent;
  const camera = {eye: {x: 0.7, y: -1.95, z: 0.62}, up: {x: 0, y: 0, z: 1}};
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
    const response = await fetch('terreng-side.json');
    if (!response.ok) throw new Error('Mangler høydedata');
    const {x, y, z, profile} = await response.json();
    const zero = profile.z[0];
    const heights = z.map(row => row.map(value => value === null ? null : value - zero));
    const mesh = {
      type: 'surface', x, y, z: heights, connectgaps: false,
      colorscale: [[0,'#285269'],[0.35,'#548685'],[0.65,'#9ca782'],[1,'#ecd9b3']],
      showscale: false, contours: {z: {show: true, start: -120, end: 120, size: 10, color: '#375257', usecolormap: false}},
      hovertemplate: 'Øst %{x} m · nord %{y} m<br>Fra antatt fot %{z:.1f} m<extra></extra>'
    };
    const marker = {type: 'scatter3d', mode: 'markers', x: [0], y: [0], z: [heights[y.indexOf(0)][x.indexOf(0)]],
      marker: {size: 5, color: '#ff8e65'}, hovertemplate: 'Oppgitt posisjon · %{z:.1f} m<extra></extra>'};
    function section(start, end, color, name) {
      return {type: 'scatter3d', mode: 'lines+markers', showlegend: false, name,
        x: profile.x.slice(start,end), y: profile.y.slice(start,end),
        z: profile.z.slice(start,end).map(value => value-zero),
        line: {color,width: 7}, marker: {color,size: 3},
        hovertemplate: name + ' · %{z:.1f} m fra antatt fot<extra></extra>'};
    }
    const crest = 11;
    let length = 0;
    for (let i = 1; i <= crest; i++) {
      length += Math.hypot(...['x','y','z'].map(axis => profile[axis][i] - profile[axis][i-1]));
    }
    function label(i, text, offset) {
      return {x: profile.x[i], y: profile.y[i], z: profile.z[i] - zero, text,
        showarrow: true, ax: 0, ay: offset, arrowcolor: '#ffe08a', arrowhead: 0,
        bgcolor: '#102527', borderpad: 4, font: {color: '#ffe08a', size: 12}};
    }
    const annotations = [label(0,'Antatt fot · 0 m',32),
      label(5,'≈ ' + Math.round(length) + ' m langs svaet',-38),
      label(crest,'Antatt kant · +' + Math.round(profile.z[crest]-zero) + ' m',-32)];
    await Plotly.newPlot(surface, [mesh, marker, section(0,crest+1,'#ffe08a','Terrengsnitt'),
      section(11,16,'#66dbff','Bak kanten')], {
      paper_bgcolor: '#102527', font: {color: '#e1eadf'}, margin: {l: 0,r: 0,b: 0,t: 0},
      scene: {camera, annotations, aspectmode: 'data', xaxis: {title: {text: 'Øst (m)'}},
        yaxis: {title: {text: 'Nord (m)'}}, zaxis: {title: {text: 'Fra antatt fot (m)'}}}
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
    document.querySelector('#front-view').hidden = cloud;
    terrain.setAttribute('aria-pressed', String(!cloud));
    points.setAttribute('aria-pressed', String(cloud));
    note.textContent = cloud ? 'Bruk måleverktøyet for å lese av avstander mellom laserpunkter.' : terrainNote;
    if (cloud && !frame.hasAttribute('src')) frame.src = 'lidar.html';
    if (!cloud) showTerrain().then(() => { if (surface.data) Plotly.Plots.resize(surface); });
  }
  points.onclick = () => select(true);
  terrain.onclick = () => select(false);
  document.querySelector('#front-view').onclick = () => {
    if (surface.data) Plotly.relayout(surface, {'scene.camera': {eye: {x:1.75,y:0.47,z:0.85}}});
  };
  reset.onclick = () => { if (surface.data) Plotly.relayout(surface, {'scene.camera': camera}); };
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      showTerrain();
    }
  });
  observer.observe(surface);
})();
