// The system crosshair can be white, which is invisible on the canvas.
// Black with a white edge, so it also shows up over black lines.
const crosshairSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="25" height="25">
  <path d="M12.5 0V25M0 12.5H25" stroke="white" stroke-width="3"/>
  <path d="M12.5 0V25M0 12.5H25" stroke="black"/>
</svg>`;
export default `url("data:image/svg+xml,${encodeURIComponent(crosshairSvg)}") 12 12, crosshair`;
