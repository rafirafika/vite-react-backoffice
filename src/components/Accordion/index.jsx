import { Accordion, AccordionSummary, Typography, Divider, AccordionDetails } from '@mui/material';
import PropTypes from 'prop-types';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const CustomAccordion = (props) => {
  const { header, children } = props;
  return (
    <Accordion
      id={header}
      defaultExpanded
      variant="outlined"
      sx={{
        '&::before': {
          display: 'none',
        },
        borderRadius: '4px',
      }}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography color="primary" variant="subtitle1" sx={{ fontWeight: 600 }}>
          {header}
        </Typography>
      </AccordionSummary>
      <Divider />
      <AccordionDetails sx={{ padding: '0.5rem 1rem' }}>{children}</AccordionDetails>
    </Accordion>
  );
};

CustomAccordion.propTypes = {
  header: PropTypes.string,
  children: PropTypes.node,
};

export default CustomAccordion;
