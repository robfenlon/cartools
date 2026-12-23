import * as React from 'react';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { useState } from 'react';

import * as api from './api';
import PageHeader from '../../components/PageHeader';
import { displayFont, signYellow } from '../../theme';

function TimeJogger() {
  const [carNumber, setCarNumber] = useState(25);
  const [isCarZeroDueTimes, setIsCarZeroDueTimes] = useState(false);
  const [is24HourInput, setIs24HourInput] = useState(true);
  const [is24HourOutput, setIs24HourOutput] = useState(true);
  const [firstCarDueTime, setFirstCarDueTime] = useState(api.defaultDate);

  const dueTime = api.calculateCarDueTime(firstCarDueTime, carNumber, isCarZeroDueTimes);
  const hasDueTime = carNumber !== '' && dueTime.isValid();

  return (
    <Box sx={{ maxWidth: 760 }}>
      <PageHeader title="Time Card Jogging" description="Cars leave at one-minute intervals." />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <Paper sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, p: 3 }}>
          <TextField
            error={carNumber < 0}
            label="Car Number"
            onChange={(e => setCarNumber(e.target.value))}
            type="number"
            value={carNumber}
          />
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <TimePicker
              ampm={!is24HourInput}
              label={`Car ${isCarZeroDueTimes ? 0 : 1} Due Time`}
              onChange={(newValue) => setFirstCarDueTime(newValue)}
              value={firstCarDueTime}
            />
          </LocalizationProvider>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Setting
              checked={isCarZeroDueTimes}
              label="Start from car 0"
              onChange={setIsCarZeroDueTimes}
            />
            <Setting checked={is24HourInput} label="24 hour input" onChange={setIs24HourInput} />
            <Setting checked={is24HourOutput} label="24 hour output" onChange={setIs24HourOutput} />
          </Box>
        </Paper>
        <Paper
          aria-live="polite"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 200,
            p: 3,
            bgcolor: signYellow,
            border: 0,
          }}
        >
          <Typography sx={{ fontWeight: 600 }}>Car {carNumber} Due Time</Typography>
          <Box
            sx={{
              fontFamily: displayFont,
              fontSize: { xs: '4.5rem', sm: '5.5rem' },
              fontWeight: 600,
              lineHeight: 1.1,
              whiteSpace: 'nowrap',
            }}
          >
            {hasDueTime ? dueTime.format(is24HourOutput ? 'HH:mm' : 'hh:mm A') : '--:--'}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}

const Setting = ({ checked, label, onChange }) =>
  <FormControlLabel
    control={<Switch checked={checked} onChange={e => onChange(e.target.checked)} />}
    label={label}
  />;

export default TimeJogger;
