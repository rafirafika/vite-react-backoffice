import { useTranslation } from 'react-i18next';
import { Box, Modal } from '@mui/material';
import PropTypes from 'prop-types';
import Toast from '@/components/CogoToast';

const ViewImage = (props) => {
  const { openImg = '', onClose = () => {} } = props;
  const { t } = useTranslation();

  return (
    <Modal open={Boolean(openImg)} data-testid="modal-view-logo" onClose={onClose}>
      <Box className="modalWrapper">
        <img
          src={openImg}
          alt="(｡•́︿•̀｡)"
          className="imgFullFit"
          onError={(e) => {
            e.currentTarget.onerror = null;
            Toast.error(t('unableLoadImg'));
            onClose();
          }}
        />
      </Box>
    </Modal>
  );
};
ViewImage.propTypes = {
  onClose: PropTypes.func,
  openImg: PropTypes.string,
};

export default ViewImage;
