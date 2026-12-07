import { cssHash, classNames } from 'css-hash';
import PropTypes from 'prop-types';

const centerContainerClass = cssHash(
  (className) => `
    .${className} {
      display: flex;
      justify-content: center;
      align-items: center;
    }
  `
);

const centerXContainerClass = cssHash(
  (className) => `
    .${className} {
      display: flex;
      justify-content: center;
    }
  `
);

const centerYContainerClass = cssHash(
  (className) => `
    .${className} {
      display: flex;
      align-items: center;
    }
  `
);

function CenterContainer(props) {
  const { children, className, center = '' } = props;

  const nProps = { ...props };
  delete nProps.className;
  delete nProps.children;

  const xy = center !== 'x' && center !== 'y';
  const centerClass = classNames(
    center === 'x' && centerXContainerClass,
    center === 'y' && centerYContainerClass,
    xy && `${centerContainerClass}`,
    className
  );

  return (
    <div className={centerClass} {...nProps}>
      {children}
    </div>
  );
}
CenterContainer.propTypes = {
  children: PropTypes.any,
  center: PropTypes.string,
  className: PropTypes.string,
};
export default CenterContainer;
