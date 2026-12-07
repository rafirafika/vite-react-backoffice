import { Dots, Levels, Sentry, Spinner, Squares, Digital, Bounce, Windmill } from 'react-activity';
import { useTheme } from '@mui/material/styles';
import PropTypes from 'prop-types';

function Loader(props) {
  const theme = useTheme();
  const { type = '', align = 'center' } = props;
  const nProps = { ...props, color: theme.palette.primary.main, className: 'mAuto' };
  delete nProps.type;
  delete nProps.align;

  const loaderType = {
    dots: <Dots {...nProps} />,
    levels: <Levels {...nProps} />,
    sentry: <Sentry {...nProps} />,
    spinner: <Spinner {...nProps} />,
    squares: <Squares {...nProps} />,
    digital: <Digital {...nProps} />,
    bounce: <Bounce {...nProps} />,
    windmill: <Windmill {...nProps} />,
  };

  let loader = <Dots {...nProps} />;
  if (loaderType[type.toLowerCase()]) {
    loader = loaderType[type.toLowerCase()];
  }

  return <div style={{ width: '100%', textAlign: align }}>{loader}</div>;
}
Loader.propTypes = {
  type: PropTypes.string,
  align: PropTypes.string,
};
export default Loader;
