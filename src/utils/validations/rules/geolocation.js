const geolocation = (options) => (text) => {
  const errorMessage = () => () => {
    const { type = 'latitude' } = options;
    let pattern;
    if (type === 'latitude') {
      pattern = /^-?(90(\.0+)?|([1-8]?\d(\.\d+)?))$/;
    } else if (type === 'longitude') {
      pattern = /^-?(180(\.0+)?|((1[0-7]\d)|([1-9]?\d))(\.\d+)?)$/;
    }
    if (text) {
      if (pattern.test(text)) return false;
    } else {
      return false;
    }
    if (options) {
      if (options.errorMessage) {
        return options.errorMessage;
      }
    }
    return `Invalid ${type}`;
  };

  return errorMessage();
};

export default geolocation;
