import { Box, Button } from '@mui/material';
import PropTypes from 'prop-types';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';

function InputFile({
  onChange = () => {},
  size = 'medium',
  color = 'primary',
  filename = 'No selected file',
  id = 'file-upload',
  multiple = false,
  base64 = true,
  variant = 'contained',
  showBtnTxt = true,
  acceptTypeFile,
  name,
  error,
  disabled,
}) {
  let text = filename;
  let styleText = { paddingLeft: '0.625rem', paddingRight: '0.625rem' };
  if (error) {
    text = error;
    styleText = { ...styleText, color: 'red' };
  }

  const handleChange = (e) => {
    const data = e.target;
    if (base64) {
      const files = e.target.files;
      const allFiles = [];
      for (const file of files) {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
          const fileInfo = {
            name: file.name,
            type: file.type,
            size: file.size,
            base64: reader.result,
            file: file,
          };

          allFiles.push(fileInfo);

          if (allFiles.length === files.length) {
            if (multiple) onChange(data, allFiles);
            else onChange(data, allFiles[0]);
          }
        };
      }
    } else if (multiple) {
      onChange(data, e.target.files);
    } else {
      const file = e.target.files[0];
      onChange(data, file);
    }
  };

  return (
    <Box display={'flex'} alignItems={'center'}>
      <label htmlFor={id}>
        <Button
          size={size}
          color={color}
          disableElevation
          component="span"
          variant={variant}
          disabled={disabled}
          startIcon={<FolderOpenIcon />}
        >
          {showBtnTxt && 'BROWSE'}
        </Button>

        <input
          type="file"
          onChange={handleChange}
          name={name}
          accept={acceptTypeFile}
          id={id}
          disabled={disabled}
          multiple={multiple}
          style={{ display: 'none' }}
        />
      </label>
      {showBtnTxt && (
        <span style={styleText} id={`${name ?? 'inputfile'}-helper-text`}>
          {text}
        </span>
      )}
    </Box>
  );
}

InputFile.propTypes = {
  onChange: PropTypes.func,
  size: PropTypes.string,
  color: PropTypes.string,
  acceptTypeFile: PropTypes.string,
  name: PropTypes.string,
  filename: PropTypes.string,
  id: PropTypes.any,
  error: PropTypes.string,
  variant: PropTypes.string,
  disabled: PropTypes.bool,
  multiple: PropTypes.bool,
  base64: PropTypes.bool,
  showBtnTxt: PropTypes.bool,
};

export default InputFile;
