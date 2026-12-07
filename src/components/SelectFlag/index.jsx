import {
  Box,
  List,
  Button,
  Popover,
  Skeleton,
  TextField,
  ListItemText,
  ListItemButton,
  InputAdornment,
} from '@mui/material';
import { findObjInArr } from '@/utils/function';
import { useState } from 'react';
import PropTypes from 'prop-types';
import SearchIcon from '@mui/icons-material/Search';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
const SelectFlag = (props) => {
  const {
    id,
    name,
    value,
    loading,
    options,
    loadText,
    onChange,
    disabled,
    keyOption,
    labelOption,
  } = props;
  const [anchorEl, setAnchorEl] = useState(null);
  const [search, setSearch] = useState('');

  const open = Boolean(anchorEl);

  const filtered = options?.filter((opt) =>
    opt?.[labelOption]?.toLowerCase().includes(search.toLowerCase())
  );

  if (loadText) {
    return (
      <Skeleton height="35px" variant="rounded" animation="wave" style={{ minWidth: '50%' }} />
    );
  }
  const selected = findObjInArr(options, keyOption, value);

  return (
    <>
      {/* Trigger */}
      <Button
        data-testid="btn-select-flag"
        variant="outlined"
        color="inherit"
        loading={loading}
        disabled={disabled}
        endIcon={<KeyboardArrowDownIcon />}
        onClick={(e) => setAnchorEl(e.currentTarget)}
        startIcon={
          selected?.[keyOption] && (
            <img
              width="20"
              loading="lazy"
              alt={selected?.[keyOption]}
              src={new URL(`./flags/${selected?.[keyOption]}.svg`, import.meta.url).href}
            />
          )
        }
        sx={{
          height: '40px',
          border: '1px solid #E8EDF2',
          '&:hover': { background: 'transparent' },
        }}
      >
        {`+${selected?.[keyOption] ?? ''}`}
      </Button>

      {/* Dropdown */}
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={() => {
          setAnchorEl(null);
          setSearch('');
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Box sx={{ width: 250, p: 1 }}>
          {/* Search */}
          <TextField
            size="small"
            placeholder="Select dial code"
            onChange={(e) => setSearch(e.target.value)}
            sx={{ '& .MuiInputBase-input': { fontSize: '0.875rem' } }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: '1.25rem', color: '#BDBDBD' }} />
                  </InputAdornment>
                ),
              },
            }}
          />

          {/* Options */}
          <List dense>
            {filtered?.map((opt) => (
              <ListItemButton
                key={opt?.[keyOption]}
                onClick={() => {
                  onChange({
                    name: name,
                    id: id ?? name,
                    value: opt?.[keyOption] ?? '',
                    selectedObj: opt ?? {},
                  });
                  setAnchorEl(null);
                  setSearch('');
                }}
                sx={{ alignItems: 'center' }}
              >
                <Box mr={'0.5rem'} mt="4px" mb={'4px'}>
                  <img
                    width="20"
                    alt={'flag'}
                    loading="lazy"
                    src={new URL(`./flags/${opt?.[keyOption]}.svg`, import.meta.url).href}
                  />
                </Box>
                <ListItemText primary={opt?.[labelOption]} />
              </ListItemButton>
            ))}
          </List>
        </Box>
      </Popover>
    </>
  );
};
SelectFlag.propTypes = {
  id: PropTypes.string,
  loading: PropTypes.bool,
  loadText: PropTypes.bool,
  disabled: PropTypes.bool,
  onChange: PropTypes.func,
  options: PropTypes.array,
  name: PropTypes.string.isRequired,
  keyOption: PropTypes.string.isRequired,
  labelOption: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};
export default SelectFlag;
