import { NumericFormat } from 'react-number-format';
import PropTypes from 'prop-types';

const TextCurrency = ({
  value,
  style,
  prefix,
  suffix,
  renderText,
  decimalScale,
  allowNegative,
  fixedDecimalScale,
  decimalSeparator = '.',
  thousandSeparator = true,
}) => {
  return (
    <div>
      <NumericFormat
        style={style}
        prefix={prefix}
        suffix={suffix}
        displayType="text"
        value={Number(value)}
        renderText={renderText}
        decimalScale={decimalScale}
        allowNegative={allowNegative}
        thousandSeparator={thousandSeparator}
        decimalSeparator={decimalSeparator}
        fixedDecimalScale={fixedDecimalScale}
      />
    </div>
  );
};

TextCurrency.propTypes = {
  value: PropTypes.string,
  style: PropTypes.object,
  prefix: PropTypes.string,
  suffix: PropTypes.string,
  renderText: PropTypes.func,
  allowNegative: PropTypes.bool,
  decimalScale: PropTypes.number,
  fixedDecimalScale: PropTypes.bool,
  decimalSeparator: PropTypes.string,
  thousandSeparator: PropTypes.oneOfType([PropTypes.bool, PropTypes.string]),
};

export default TextCurrency;
