import React, { useMemo, useState } from 'react';
import { themes } from '../utils/helpers';

const SettingsContent = ({ theme, setTheme, setStoreLogo }) => {
  const [tempLogo, setTempLogo] = useState('');
  const [isThemeOpen, setIsThemeOpen] = useState(true);

  const currentThemePreview = useMemo(() => {
    const t = themes.find((x) => x.name === theme?.name) || theme;
    return t;
  }, [theme]);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempLogo(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (tempLogo) setStoreLogo(tempLogo);
  };

  return (
    <div className={`p-6 rounded-xl shadow-lg`} style={{ backgroundColor: theme.secondary }}>
      <h2 className={`text-xl font-semibold mb-6`} style={{ color: theme.text }}>
        Pengaturan & Kustomisasi
      </h2>
      <p className={`mb-4 font-medium`} style={{ color: theme.accent }}>
        Kelola pengaturan aplikasi, termasuk logo dan tema warna.
      </p>

      {/* Kustomisasi Logo Toko */}
      <div className="mb-6">
        <label className={`block text-sm font-bold mb-2`} style={{ color: theme.accent }} htmlFor="store-logo">
          Logo Toko
        </label>
        <div className="flex items-center space-x-4">
          <input
            id="store-logo"
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            className={`block w-full text-sm
              file:mr-4 file:py-2 file:px-4
              file:rounded-full file:border-0
              file:text-sm file:font-semibold
            `}
            // NOTE: CSS "file" pseudo prop isn't valid inline in React; keep original behavior minimal
            style={{ color: theme.text }}
          />
          {tempLogo && <img src={tempLogo} alt="Logo Preview" className="w-12 h-12 rounded-full object-cover" />}
        </div>
      </div>

      <button
        onClick={handleSave}
        className={`font-bold py-2 px-4 rounded-lg transition-colors duration-200`}
        style={{ backgroundColor: theme.accent, color: theme.background }}
      >
        Simpan Perubahan
      </button>

      {/* Pemilihan Tema (Collapsible) */}
      <div className={`mt-10 pt-6 border-t`} style={{ borderColor: theme.special }}>
        <button
          type="button"
          onClick={() => setIsThemeOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-3 mb-4 select-none"
          style={{ color: theme.text }}
          aria-expanded={isThemeOpen}
        >
          <div className="flex items-center gap-3">
            <span className="text-lg font-semibold">Pilih Tema Warna</span>

            {/* Preview Ringkas tema aktif */}
            <span
              className="w-5 h-5 rounded-full inline-block"
              style={{
                background: currentThemePreview
                  ? `linear-gradient(to right, ${currentThemePreview.background}, ${currentThemePreview.secondary}, ${currentThemePreview.accent})`
                  : undefined,
              }}
              title={currentThemePreview?.name}
            />
            <span className="text-xs font-medium" style={{ color: theme.accent }}>
              {currentThemePreview?.name || theme?.name}
            </span>
          </div>

          {/* Indikator chevron */}
          <span
            aria-hidden="true"
            className={`transition-transform duration-300`}
            style={{ transform: isThemeOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
          >
            ▼
          </span>
        </button>

        {/* Slide down/up smooth */}
        <div
          className="overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out"
          style={{
            maxHeight: isThemeOpen ? 420 : 0,
            opacity: isThemeOpen ? 1 : 0,
          }}
        >
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pb-2">
            {themes
              .slice()
              .sort((a, b) => {
                const pick = (x) => x?.name === 'Light Black-White (Grey)' ? 1 : (x?.name === 'Noir Velvet' ? 2 : 0);
                // prioritize: Noir Velvet in "dark side" (col 1), Light in "light side" (col 2)
                return pick(a) - pick(b);
              })
              .map((t, index) => (
              <div
                key={index}
                className={`p-2 rounded-lg cursor-pointer flex flex-col items-center justify-center transition-transform hover:scale-105 ${
                  theme?.name === t.name ? `ring-2` : ''
                }`}
                style={{ ringColor: t.accent, backgroundColor: 'transparent' }}
                onClick={() => setTheme(t)}
              >
                <div
                  className="w-full h-8 rounded-md"
                  style={{
                    background: `linear-gradient(to right, ${t.background}, ${t.secondary}, ${t.accent})`,
                  }}
                ></div>
                <p className={`mt-2 text-xs font-medium text-center`} style={{ color: t.accent }}>
                  {t.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsContent;
