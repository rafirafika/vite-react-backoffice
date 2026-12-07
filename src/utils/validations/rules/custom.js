const custom = (options) => (value, state) => (name) => {
  const result = options.error(value, state);

  // case 1: error() return boolean
  if (typeof result === 'boolean') {
    if (result) return false; // valid
    return typeof options.errorMessage === 'function'
      ? options.errorMessage()
      : options.errorMessage;
  }

  // case 2: error() return { isValid, data }
  if (typeof result === 'object') {
    if (result.isValid) return false; // valid

    if (typeof options.errorMessage === 'function') {
      return options.errorMessage(result.data, name);
    }

    return options.errorMessage;
  }

  return false; // assume valid
};

export default custom;
