import { cssHash } from 'css-hash';

const scrollbarSize = 6;
const scrollbarOffset = 2;
const scrollbarRadius = 5;
const scrollbarColor = '#CFCFCF';

export const psNavbarClass = cssHash(
  (className) => `
    .${className} .ps {
      overflow: hidden !important;
      overflow-anchor: none;
      -ms-overflow-style: none;
      touch-action: auto;
      -ms-touch-action: auto;
    }

    .${className} .ps__rail-x {
      display: none;
      opacity: 0;
      transition: background-color 0.2s linear, opacity 0.2s linear;
      -webkit-transition: background-color 0.2s linear, opacity 0.2s linear;
      height: ${scrollbarSize}px;
      bottom: 0px;
      position: absolute;
    }

    .${className} .ps__rail-y {
      display: none;
      opacity: 0;
      transition: background-color 0.2s linear, opacity 0.2s linear;
      -webkit-transition: background-color 0.2s linear, opacity 0.2s linear;
      width: ${scrollbarSize}px;
      right: 0;
      position: absolute;
    }

    .${className} .ps--active-x > .ps__rail-x,
    .${className} .ps--active-y > .ps__rail-y {
      display: block;
      background-color: transparent;
    }

    .${className} .ps:hover > .ps__rail-x,
    .${className} .ps:hover > .ps__rail-y,
    .${className} .ps--focus > .ps__rail-x,
    .${className} .ps--focus > .ps__rail-y,
    .${className} .ps--scrolling-x > .ps__rail-x,
    .${className} .ps--scrolling-y > .ps__rail-y {
      opacity: 1;
    }

    .${className} .ps .ps__rail-x:hover,
    .${className} .ps .ps__rail-y:hover,
    .${className} .ps .ps__rail-x:focus,
    .${className} .ps .ps__rail-y:focus,
    .${className} .ps .ps__rail-x.ps--clicking,
    .${className} .ps .ps__rail-y.ps--clicking {
      opacity: 1;
    }

    .${className} .ps__thumb-x {
      border-radius: ${scrollbarRadius}px;
      background-color: ${scrollbarColor};
      transition: background-color 0.2s linear, height 0.2s ease-in-out;
      -webkit-transition: background-color 0.2s linear, height 0.2s ease-in-out;
      height: ${scrollbarSize}px;
      bottom: ${scrollbarOffset}px;
      position: absolute;
    }

    .${className} .ps__thumb-y {
      border-radius: ${scrollbarRadius}px;
      background-color: ${scrollbarColor};
      transition: background-color 0.2s linear, width 0.2s ease-in-out;
      -webkit-transition: background-color 0.2s linear, width 0.2s ease-in-out;
      width: ${scrollbarSize}px;
      right: ${scrollbarOffset}px;
      position: absolute;
    }
    
    @supports (-ms-overflow-style: none) {
      .${className} .ps {
        overflow: auto !important;
      }
    }

    @media screen and (-ms-high-contrast: active), (-ms-high-contrast: none) {
      .${className} .ps {
        overflow: auto !important;
      }
    }
`,
);
