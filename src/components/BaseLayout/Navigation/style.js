import { cssHash } from 'css-hash';
import { getDecryptColor } from '@/components/Theme/constant.js';

const colors = getDecryptColor();

const linkColor = colors.linkColor;
const linkHoverActiveColor = colors.linkHoverActiveColor;
const linkBgColor = colors.gradient;
const linkHoverActiveBgColor = colors.linkHoverActiveBgColor;
const linkBorderBottom = `0px solid ${colors.linkBorderBottom}`;

const subLinkColor = colors.subLinkColor;
const subLinkHoverActiveColor = colors.subLinkHoverActiveColor;
const subLinkBgColor = colors.gradient;
const subLinkHoverActiveBgColor = colors.gradient;
const subLinkBorderTop = `0px solid ${colors.subLinkBorderTop}`;

const liLevel1Left = 5;

export const navigationClass = cssHash(
  (className) => `
    .${className} {
      width: 100%;
      position: relative;
      margin: 0rem;
      padding: 0rem;
      list-style: none;
      display: flex;
      flex-direction: column;
    }
    .${className} .chevron-icon {
      -webkit-transition: transform 0.3s ease;
      -o-transition: transform 0.3s ease;
      transition: transform 0.3s ease;
    }
    .${className} li.active .chevron-icon {
      transform: rotate(90deg);
    }
    .${className} > li {
      position: relative;
      border-bottom: ${linkBorderBottom};
      background :${linkBgColor};
    }

    
    .${className} > li > a {
      display: block;
      background: ${linkBgColor};
      color: ${linkColor};
      font-size: 0.875rem;
      font-weight: 500;
      line-height: 3.4;
      text-decoration: none;
      padding-left: 1.25rem;
      white-space: nowrap;
      position: relative;
      -webkit-transition: background-color 200ms ease-in-out;
      -moz-transition: background-color 200ms ease-in-out;
      -o-transition: background-color 200ms ease-in-out;
      -ms-transition: background-color 200ms ease-in-out;
      transition: background-color 200ms ease-in-out;
      
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;

    }
    .${className} > li:hover > a,
    .${className} > li.active > a  {
      color: ${linkHoverActiveColor};
      background: ${linkHoverActiveBgColor};
    }
    .${className} > li ul {
      margin: 0.625rem 0rem 0rem 0rem;
      padding: 0rem;
      list-style: none;
      overflow: hidden;
      position : relative
    }
  
    .${className} > li ul li {
      position: relative;
      border-top: ${subLinkBorderTop};
    }
    .${className} > li ul li a {
      display: block;
      line-height: 2.5;
      font-size:  0.875rem;
      color: ${subLinkColor};
      font-weight: 400;
      text-decoration: none;
      background: ${subLinkBgColor};
      -webkit-transition: all 200ms ease;
      -moz-transition: all 200ms ease;
      -ms-transition: all 200ms ease;
      -o-transition: all 200ms ease;
      transition: all 200ms ease;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .${className} > li ul li.active > a::before {
      content: "◉";
      position: absolute;
      left: 3.438rem;
    }

    
    .${className} > li ul li.active > a,
    .${className} > li ul li a:hover {
      background: ${subLinkHoverActiveBgColor};
      padding-left: ${liLevel1Left}rem;
      color: ${subLinkHoverActiveColor};
    }
    .${className} > li > ul > li > a {
      padding-left: ${liLevel1Left}rem;
      padding-right: 0.625rem;
    }
    .${className} > li > ul > li > a:hover,
    .${className} > li > ul > li.active > a {
    }
    .${className} li.has-child > a {
      padding-right: 1.875rem;
    }
    .${className} li.has-child > a .label {
      right: 1.875rem;
    }
`
);

export const navCompactClass = cssHash(
  (className) => `
    .${className} {
      width: 100%;
      position: relative;
      margin: 0rem;
      padding: 0rem;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.313rem;
    }
   
    .${className} > li {
      position: relative;
      border-bottom: ${linkBorderBottom};
    }
    .${className} > li > a {
      display: block;
      background: ${linkBgColor};
      color: ${linkColor};
      font-size:  0.875rem;
      font-weight: 500;
      line-height: 3.4;
      text-decoration: none;
      padding: 0.75rem 0.938rem;
      white-space: nowrap;
      position: relative;
      -webkit-transition: background-color 200ms ease-in-out;
      -moz-transition: background-color 200ms ease-in-out;
      -o-transition: background-color 200ms ease-in-out;
      -ms-transition: background-color 200ms ease-in-out;
      transition: background-color 200ms ease-in-out;
      
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .${className} > li:hover > a,
    .${className} > li.active > a {
      color: ${linkHoverActiveColor};
      font-weight : bold;
      background: ${linkHoverActiveBgColor};
    }
`
);
