import { getDecryptColor, colorDefault } from '@/components/Theme/constant';
import { render, screen, waitFor } from '@testing-library/react';
import { ENCRYPT_KEY } from '@/utils/constant.js';
import * as utils from '@/utils/function.js';
import * as ThemeConstant from '@/components/Theme/constant';
import storage from '@/utils/storage.js';
import CryptoJS from 'crypto-js';
import MyThemeProvider from '@/components/Theme';
import ThemeFromSession from '@/components/Theme/themeFromSession';

vi.mock('@/utils/storage.js', () => ({
  default: {
    get: vi.fn(),
  },
}));

describe('getDecryptColor', () => {
  it('should return default color when storage empty', () => {
    storage.get.mockReturnValue(null);
    const result = getDecryptColor();
    expect(result).toEqual(colorDefault);
  });
  it('should decrypt color from storage', () => {
    const mockColor = {
      primary: '#ffffff',
      secondary: '#000000',
    };

    const encrypted = CryptoJS.AES.encrypt(JSON.stringify(mockColor), ENCRYPT_KEY).toString();
    storage.get.mockReturnValue(encrypted);
    const result = getDecryptColor();
    expect(result).toEqual(mockColor);
  });
});

vi.mock('@/utils/function.js', () => ({
  saveToSession: vi.fn(),
  changeFavicon: vi.fn(),
}));

describe('MyThemeProvider', () => {
  it('render children after loading finished', async () => {
    render(
      <MyThemeProvider>
        <div>Test Children</div>
      </MyThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Test Children')).toBeInTheDocument();
    });

    expect(utils.saveToSession).toHaveBeenCalledTimes(2);
    expect(utils.changeFavicon).toHaveBeenCalled();
  });
});

describe('ThemeFromSession', () => {
  it('should call getDecryptColor and render children', () => {
    const spy = vi.spyOn(ThemeConstant, 'getDecryptColor').mockReturnValue(colorDefault);

    render(
      <ThemeFromSession>
        <div>Test Child</div>
      </ThemeFromSession>
    );

    expect(spy).toHaveBeenCalled();
    expect(screen.getByText('Test Child')).toBeInTheDocument();
  });
});
