import * as React from 'react';
import AddIcon from '@mui/icons-material/Add';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import DeleteIcon from '@mui/icons-material/DeleteOutlined';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { useState } from 'react';

import * as api from './api';
import PageHeader from '../../components/PageHeader';

const tableStyles = {
  '& td': { fontSize: '1rem', whiteSpace: 'nowrap' },
  '& tbody tr:last-child td': { borderBottom: 0 },
  // Too narrow for columns, so show each tyre as a list of labelled results.
  '@container (max-width: 800px)': {
    '&, & tbody': { display: 'block' },
    '& thead': { display: 'none' },
    '& tbody tr': {
      display: 'grid',
      gridTemplateColumns: '1fr auto',
      alignItems: 'center',
      py: 1,
      '&:not(:last-child)': { borderBottom: 1, borderColor: 'divider' },
    },
    '& tbody td': { border: 0 },
    '& tbody td:first-of-type': { pr: 0 },
    '& td[data-label]': {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      gridColumn: '1 / -1',
      order: 1,
      py: 0.75,
      '&::before': { content: 'attr(data-label)', color: 'text.secondary' },
    },
  },
};

let nextId = 0;
const newTyre = () => ({
  id: nextId++,
  profile: 45,
  radius: 15,
  width: 195
});

function TyreSize() {
  const [distanceUnit, setDistanceUnit] = useState('metric');
  const [rows, setRows] = useState(() => [newTyre()]);

  const singleRoadUnit = distanceUnit === 'metric' ? 'km' : 'mile';
  const singleDistanceUnit = distanceUnit === 'metric' ? 'mm' : '"';

  const addRow = () => {
    setRows([
      ...rows,
      newTyre() // add one new item at the end
    ])
  }

  const removeRow = id => {
    setRows(rows.filter((tyre) =>
      tyre.id !== id
    ));
  }

  const updateRow = (id, field, newValue) => {
    setRows(rows.map((tyre) => {
      if (tyre.id === id) {
        tyre[field] = newValue;
        return tyre;
      }
      return tyre;
    }));
  }

  return (
    <Box sx={{ maxWidth: 1040 }}>
      <PageHeader title="Tyre Size Calculator" description="Add a row for each tyre you want to compare.">
        <ToggleButtonGroup
          aria-label="Output unit"
          color="primary"
          exclusive
          onChange={(event, unit) => unit && setDistanceUnit(unit)}
          size="small"
          sx={{ bgcolor: 'background.paper' }}
          value={distanceUnit}
        >
          <ToggleButton value="metric" sx={{ px: 2 }}>Metric</ToggleButton>
          <ToggleButton value="imperial" sx={{ px: 2 }}>Imperial</ToggleButton>
        </ToggleButtonGroup>
      </PageHeader>
      <TableContainer component={Paper} sx={{ containerType: 'inline-size' }}>
        <Table sx={tableStyles}>
          <TableHead>
            <TableRow>
              <TableCell>Tyre size</TableCell>
              <TableCell align="right">Sidewall</TableCell>
              <TableCell align="right">Radius</TableCell>
              <TableCell align="right">Diameter</TableCell>
              <TableCell align="right">Circumference</TableCell>
              <TableCell align="right">Revs/{singleRoadUnit}</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((tyre) => {
              const { id, profile, radius, width } = tyre;

              return (
                <TableRow key={`row-${id}`} data-row-index={id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <SizeField label="Width (mm)" onChange={value => updateRow(id, 'width', value)} value={width} />
                      <span>/</span>
                      <SizeField label="Profile (%)" onChange={value => updateRow(id, 'profile', value)} value={profile} />
                      <span>R</span>
                      <SizeField label="Rim diameter (inches)" onChange={value => updateRow(id, 'radius', value)} value={radius} />
                    </Box>
                  </TableCell>
                  <TableCell align="right" data-label="Sidewall">{api.getSidewall(tyre, distanceUnit)} {singleDistanceUnit}</TableCell>
                  <TableCell align="right" data-label="Radius">{api.getRadius(tyre, distanceUnit)} {singleDistanceUnit}</TableCell>
                  <TableCell align="right" data-label="Diameter">{api.getDiameter(tyre, distanceUnit)} {singleDistanceUnit}</TableCell>
                  <TableCell align="right" data-label="Circumference">{api.getCircumference(tyre, distanceUnit)} {singleDistanceUnit}</TableCell>
                  <TableCell align="right" data-label={`Revs/${singleRoadUnit}`}>{api.getRotations(tyre, distanceUnit)}</TableCell>
                  <TableCell align="right" padding="checkbox">
                    <IconButton aria-label="Remove tyre" onClick={() => removeRow(id)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <Button onClick={addRow} startIcon={<AddIcon />} sx={{ mt: 2 }} variant="contained">
        Add tyre
      </Button>
    </Box>
  );
}

const SizeField = ({ label, onChange, value }) =>
  <TextField
    error={+value < 0}
    onChange={e => onChange(e.target.value)}
    size="small"
    slotProps={{ htmlInput: { 'aria-label': label, title: label } }}
    sx={{ width: 72 }}
    type="number"
    value={value}
  />;

export default TyreSize;
