import * as React from 'react';
import Box from '@mui/material/Box';
import GlobalStyles from '@mui/material/GlobalStyles';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import { useState } from 'react';

import * as api from './api';
import './index.css';
import headlightPattern from './headlight_pattern.png';

// The fields and labels are placed by pixel over the picture, so this tool keeps
// MUI's default look on a white page instead of using the app's theme.
const plainTheme = createTheme();

function HeadlightAiming() {
  const [distance, setDistance] = useState(0);
  const [height, setHeight] = useState(0);
  const [lampsDistance, setLampsDistance] = useState(0);

  let leftOffset = '- mm';
  let rightOffset = '- mm';
  let floorOffset = '- mm';

  if (!isNaN(distance) && !isNaN(height) && !isNaN(lampsDistance)) {
    leftOffset = api.calculateLeftOffset(distance, lampsDistance) + ' mm';
    rightOffset = api.calculateRightOffset(distance, lampsDistance) + ' mm';
    floorOffset = api.calculateFloorOffset(distance, height) + ' mm';
  }

  return (
    <ThemeProvider theme={plainTheme}>
      <GlobalStyles styles={{ 'html body': { backgroundColor: '#fff' } }} />
      <Box sx={{ color: 'text.primary' }}>
      <Typography variant="h4">Headlight Aiming</Typography>
      <div style={{ position: 'absolute' }}>
        <TextField
          error={distance < 0}
          label="Distance (mm)"
          onChange={(e => setDistance(e.target.value))}
          type="number"
          value={distance}
          sx={{ backgroundColor: "white", position: "absolute", left: "20px", top: "300px" }}
        />
        <TextField
          error={height < 0}
          label="Height (mm)"
          onChange={(e => setHeight(e.target.value))}
          type="number"
          value={height}
          sx={{ backgroundColor: "white", position: "absolute", left: "410px", top: "314px" }}
        />
        <TextField
          error={lampsDistance < 0}
          label="Distance between lamps (mm)"
          onChange={(e => setLampsDistance(e.target.value))}
          type="number"
          value={lampsDistance}
          sx={{ backgroundColor: "white", position: "absolute", left: "500px", top: "100px" }}
        />
        <img alt="" src={headlightPattern} />
        <Typography align="center" variant="h6" sx={{color: "orange", position: "absolute", right: "680px", top: "210px"}}>{floorOffset}</Typography>
        <Typography align="center" variant="h6" sx={{color: "blue", position: "absolute", right: "500px", top: "135px"}}>{leftOffset}</Typography>
        <Typography align="center" variant="h6" sx={{color: "salmon", position: "absolute", left: "289px", top: "120px"}}>{rightOffset}</Typography>
      </div>
      </Box>
    </ThemeProvider>
  );
}

export default HeadlightAiming;
