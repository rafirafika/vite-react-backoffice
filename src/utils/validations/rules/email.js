const email = (options) => (text) => {
  const pattern = /^[\w.+-]+@([\w-]+\.)+[\w-]{2,}$/;
  const errorMessage = () => (fieldName) => {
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
    return 'invalid email format';
  };

  return errorMessage();
};

export default email;
