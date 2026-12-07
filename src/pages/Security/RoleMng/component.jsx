import {
  Table,
  Stack,
  Collapse,
  TableRow,
  Checkbox,
  TableBody,
  IconButton,
  FormControlLabel,
} from '@mui/material';
import { TableCellV2, TableRowV2 } from '@/components/Styled/table';
import React, { useState } from 'react';
import PropTypes from 'prop-types';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

export const CollapseRow = (props) => {
  const { row, isShow = false, onCheck = () => {} } = props;
  const [open, setOpen] = useState(true);

  return (
    <React.Fragment>
      <TableRow data-testid={`parentMenu-${row.name}`}>
        <TableCellV2>
          {row.submenus?.length > 0 && (
            <IconButton size="small" onClick={() => setOpen(!open)}>
              {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            </IconButton>
          )}
        </TableCellV2>
        <TableCellV2>{row.name}</TableCellV2>
        <TableCellV2 align="left" width={300}>
          <Checkbox
            value={row.id}
            name={'parent'}
            disabled={isShow}
            checked={Boolean(row.status)}
            onChange={(e) => onCheck(e.target)}
          />
        </TableCellV2>
      </TableRow>
      {row.submenus?.length > 0 && (
        <TableRow>
          <TableCellV2 style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
            <Collapse in={open} timeout="auto" unmountOnExit>
              <Table size="small">
                <TableBody>
                  {row.submenus.map((item) => (
                    <TableRowV2 key={item.id} data-testid={`chdMenu-${item.name}`}>
                      <TableCellV2 width={50} />
                      <TableCellV2 component="th" scope="row">
                        {item.name}
                      </TableCellV2>
                      <TableCellV2 width={300}>
                        <Stack direction={'row'} gap={'1rem'}>
                          <FormControlLabel
                            sx={{ mx: 0 }}
                            control={
                              <Checkbox
                                name={'childCRUD'}
                                value={item.id}
                                disabled={isShow}
                                checked={Boolean(
                                  item.read && item.create && item.delete && item.update
                                )}
                                onChange={(e) => onCheck(e.target)}
                              />
                            }
                            label="CRUD"
                          />
                          <FormControlLabel
                            sx={{ mx: 0 }}
                            control={
                              <Checkbox
                                name={'childViewOnly'}
                                value={item.id}
                                disabled={isShow}
                                checked={Boolean(
                                  item.read && !item.create && !item.delete && !item.update
                                )}
                                onChange={(e) => onCheck(e.target)}
                              />
                            }
                            label="View Only"
                          />
                        </Stack>
                      </TableCellV2>
                    </TableRowV2>
                  ))}
                </TableBody>
              </Table>
            </Collapse>
          </TableCellV2>
        </TableRow>
      )}
    </React.Fragment>
  );
};
CollapseRow.propTypes = {
  row: PropTypes.object,
  isShow: PropTypes.bool,
  onCheck: PropTypes.func,
};
