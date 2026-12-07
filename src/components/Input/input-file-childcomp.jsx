import PropTypes from 'prop-types';

function InputFile({
  name,
  disabled,
  children,
  acceptTypeFile,
  base64 = true,
  multiple = false,
  id = 'file-upload',
  onChange = () => {},
}) {
  const onChangeHandler = (e) => {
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
            multiple ? onChange(data, allFiles) : onChange(data, allFiles[0]);
          }
        };
      }
    } else {
      let files = e.target.files[0];
      onChange(data, files);
    }
  };

  return (
    <span style={{ textAlign: 'center' }}>
      <label htmlFor={id}>
        {children}
        <input
          type="file"
          onChange={onChangeHandler}
          name={name}
          accept={acceptTypeFile}
          id={id}
          disabled={disabled}
          multiple={multiple}
          style={{ display: 'none' }}
        />
      </label>
    </span>
  );
}

InputFile.propTypes = {
  name: PropTypes.string,
  disabled: PropTypes.bool,
  children: PropTypes.any,
  acceptTypeFile: PropTypes.string,
  base64: PropTypes.bool,
  multiple: PropTypes.bool,
  id: PropTypes.any,
  onChange: PropTypes.func,
};

export default InputFile;
