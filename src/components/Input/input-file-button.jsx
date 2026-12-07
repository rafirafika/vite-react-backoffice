import React from 'react';
import { Button } from '@mui/material';
import PropTypes from 'prop-types';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';

function InputFileButton(props) {
  const {
    onChange = () => {},
    size = 'medium',
    color = 'primary',
    acceptTypeFile,
    name,
    id = 'file-upload',
    variant = 'contained',
    disabled = false,
    multiple = false,
    base64 = true,
    customText = 'BROWSE FILE',
  } = props;
  let btnText = customText ?? 'BROWSE FILE';

  const onChangeLocal = (e) => {
    const data = e.target;
    if (base64) {
      let files = e.target.files;
      let allFiles = [];
      for (const file of files) {
        let reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
          let fileInfo = {
            name: file.name,
            type: file.type,
            size: file.size,
            base64: reader.result,
            file: file,
          };

          allFiles.push(fileInfo);

          if (allFiles.length === files.length) {
            if (props.multiple) onChange(data, allFiles);
            else onChange(data, allFiles[0]);
          }
        };
      }
    } else {
      let files = e.target.files[0];
      onChange(data, files);
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <label htmlFor={id}>
        <Button
          variant={variant}
          color={color}
          size={size}
          disabled={disabled}
          component="span"
          startIcon={<FolderOpenIcon />}
        >
          {btnText}
        </Button>

        <input
          type="file"
          onChange={(e) => onChangeLocal(e)}
          name={name}
          accept={acceptTypeFile}
          id={id}
          disabled={disabled}
          multiple={multiple}
          style={{ display: 'none' }}
        />
      </label>
    </div>
  );
}

InputFileButton.propTypes = {
  onChange: PropTypes.func,
  size: PropTypes.string,
  color: PropTypes.string,
  acceptTypeFile: PropTypes.string,
  name: PropTypes.string,
  id: PropTypes.any,
  variant: PropTypes.string,
  disabled: PropTypes.bool,
  multiple: PropTypes.bool,
  base64: PropTypes.bool,
  customText: PropTypes.string,
};

export default InputFileButton;
