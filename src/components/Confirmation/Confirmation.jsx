import { Button, Typography } from '@mui/material';
import { useState } from 'react';
import Modal from '@/components/Modal';
import i18next from '@/locales';
import PropTypes from 'prop-types';

function Confirmation(props) {
  const {
    message,
    onClose = () => {},
    onConfirm = () => {},
    okLabel = i18next.t('yes'),
    cancelLabel = i18next.t('no'),
    title = i18next.t('confirmation'),
  } = props;
  const [loading, setLoading] = useState(false);

  const handleConfirmClick = async () => {
    try {
      setLoading(true);
      await onConfirm();
    } finally {
      setLoading(false);
    }
  };
  return (
    <Modal open={true} data-testid="modal-confirmation">
      <Modal.Header>
        <Typography variant="body1">{title}</Typography>
      </Modal.Header>
      <Modal.Content>
        <Typography gutterBottom>{message}</Typography>
      </Modal.Content>
      <Modal.Footer sx={{ justifyContent: 'right' }}>
        <Button
          size="small"
          color="primary"
          onClick={onClose}
          variant="outlined"
          disabled={loading}
        >
          {cancelLabel}
        </Button>
        <Button
          size="small"
          color="primary"
          loading={loading}
          variant="contained"
          onClick={handleConfirmClick}
        >
          {okLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
Confirmation.propTypes = {
  title: PropTypes.string,
  message: PropTypes.string,
  okLabel: PropTypes.string,
  onClose: PropTypes.func,
  onConfirm: PropTypes.func,
  cancelLabel: PropTypes.string,
};
export default Confirmation;
