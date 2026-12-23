import * as React from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import { useState } from 'react';

import * as api from './api';
import PageHeader from '../../components/PageHeader';
import headlightPattern from './headlight_pattern.png';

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
    <>
      <PageHeader title="Headlight Aiming" description="Measure the car to find where its beams should land on the wall." />
      <Paper sx={{ width: 'fit-content', maxWidth: '100%', overflow: 'auto' }}>
        {/* Everything is placed by pixel over the picture, so this must stay the picture's size. */}
        <Box sx={{ position: 'relative', width: 'max-content' }}>
          <Box component="img" alt="" src={headlightPattern} sx={{ display: 'block' }} />
          <Measurement label="Distance (mm)" onChange={setDistance} position={{ left: 20, top: 300 }} value={distance} />
          <Measurement label="Height (mm)" onChange={setHeight} position={{ left: 410, top: 314 }} value={height} />
          <Measurement label="Distance between lamps (mm)" onChange={setLampsDistance} position={{ left: 500, top: 100 }} value={lampsDistance} />
          <Result color="orange" position={{ right: 680, top: 210 }}>{floorOffset}</Result>
          <Result color="blue" position={{ right: 500, top: 135 }}>{leftOffset}</Result>
          <Result color="salmon" position={{ left: 289, top: 120 }}>{rightOffset}</Result>
        </Box>
      </Paper>
    </>
  );
}

const Measurement = ({ label, onChange, position, value }) =>
  <TextField
    error={value < 0}
    label={label}
    onChange={e => onChange(e.target.value)}
    sx={{ bgcolor: 'background.paper', position: 'absolute', width: 210, ...position }}
    type="number"
    value={value}
  />;

// The colours match the lines in the picture.
const Result = ({ children, color, position }) =>
  <Typography
    component="div"
    sx={{ color, lineHeight: '32px', position: 'absolute', whiteSpace: 'nowrap', ...position }}
    variant="h6"
  >
    {children}
  </Typography>;

export default HeadlightAiming;
