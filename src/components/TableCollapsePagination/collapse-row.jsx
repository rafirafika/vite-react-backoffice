import { IconButton, Stack, Chip } from '@mui/material';
import { StyledTableCellSmall, StyledTableRow } from '@/components/Styled/table';

import React, { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

const CollapseRow = (props) => {
  const { row = {}, indexRow, dataMaping = [], childName = 'data', keyBody } = props;
  const [open, setOpen] = useState(false);

  const sumChild = useMemo(() => {
    return row?.[childName]?.length;
  }, [row]);

  return (
    <React.Fragment>
      <StyledTableRow data-testid="row-parent">
        {dataMaping?.map((body, index) => {
          let value = row?.[body.key];
          if (body?.customValue) {
            value = body.customValue(row, indexRow);
          }
          return (
            <StyledTableCellSmall
              key={`cell-parent${index}_${body.key}`}
              width={body?.width}
              align={body?.bAlign}
            >
              {index === 0 && sumChild > 0 ? (
                <Stack direction={'row'} gap={'0.5rem'} alignItems={'center'}>
                  <span>{value}</span>
                  <IconButton size="small" disableRipple onClick={() => setOpen(!open)}>
                    <Chip label={sumChild + 1} color="secondary" size="small" />
                    {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                  </IconButton>
                </Stack>
              ) : (
                value
              )}
            </StyledTableCellSmall>
          );
        })}
      </StyledTableRow>
      {open &&
        row?.[childName]?.map((item, idxItm) => (
          <StyledTableRow key={`row-child${idxItm}-${keyBody}`} data-testid="row-child">
            {dataMaping?.map((body, index) => {
              let value = item?.[body.key];
              if (body?.customValue) {
                value = body.customValue(item, index);
              }
              return (
                <StyledTableCellSmall
                  key={`cell-child${index}_${body.key}`}
                  width={body?.width}
                  align={body?.bAlign}
                >
                  {body?.hideInChild ? '' : value}
                </StyledTableCellSmall>
              );
            })}
          </StyledTableRow>
        ))}
    </React.Fragment>
  );
};

CollapseRow.propTypes = {
  row: PropTypes.object,
  keyBody: PropTypes.string,
  indexRow: PropTypes.number,
  childName: PropTypes.string,
  dataMaping: PropTypes.array,
};

export default CollapseRow;
