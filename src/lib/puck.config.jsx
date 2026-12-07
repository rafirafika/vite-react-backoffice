/* eslint-disable react-hooks/rules-of-hooks */
import * as React from 'react';
import { formatCampaignDate } from '@/utils/function';
import { useCampaign } from '@/pages/Marketing/Campaign/ctx';
import { useNavigate } from 'react-router-dom';
import { DatePicker } from '@mui/x-date-pickers';
import { Button } from '@mui/material';
import moment from '@/utils/moment';
import PropTypes from 'prop-types';
import DynamicDatePicker from '@/components/DynamicDatePicker';

// eslint-disable-next-line react-refresh/only-export-components
function RouterButton({ label, variant, backgroundColor, padding, radius, color, width }) {
  const navigate = useNavigate();

  return (
    <Button
      variant={variant}
      onClick={() => navigate('/cash-in')}
      style={{
        borderRadius: radius,
        padding: `${padding} !important`,
        backgroundColor,
        color,
        width,
        fontSize: '12px',
        height: '48px',
        fontWeight: 700,
        fontStyle: 'normal',
        lineHeight: '20px',
      }}
    >
      {label}
    </Button>
  );
}
RouterButton.propTypes = {
  label: PropTypes.string,
  color: PropTypes.string,
  width: PropTypes.string,
  radius: PropTypes.string,
  variant: PropTypes.string,
  padding: PropTypes.string,
  backgroundColor: PropTypes.string,
};

export const config = {
  components: {
    Card: {
      label: 'Card',
      fields: {
        slot: { type: 'slot', label: 'Inner Content' },
      },
      resolveFields: (data) => {
        const { backgroundType } = data.props;
        const fields = {
          backgroundType: {
            type: 'radio',
            label: 'Background Type',
            options: [
              { label: 'Color Only', value: 'color' },
              { label: 'Image Only', value: 'image' },
              { label: 'Color + Image', value: 'both' },
            ],
            defaultValue: 'color',
          },

          backgroundColor: { type: 'text', label: 'Background Color' },
          padding: { type: 'text', label: 'Padding (e.g. 20px)' },
          radius: { type: 'text', label: 'Border Radius (e.g. 12px)' },
        };

        if (backgroundType === 'image' || backgroundType === 'both') {
          return {
            ...fields,

            backgroundImage: {
              type: 'text',
              label: 'Background Image URL',
            },
            backgroundSize: {
              type: 'select',
              label: 'Background Size',
              options: [
                { label: 'Cover', value: 'cover' },
                { label: 'Contain', value: 'contain' },
                { label: 'Auto', value: 'auto' },
              ],
            },

            backgroundRepeat: {
              type: 'select',
              label: 'Background Repeat',
              options: [
                { label: 'No Repeat', value: 'no-repeat' },
                { label: 'Repeat', value: 'repeat' },
                { label: 'Repeat X', value: 'repeat-x' },
                { label: 'Repeat Y', value: 'repeat-y' },
              ],
            },

            backgroundPosition: {
              type: 'select',
              label: 'Background Position',
              options: [
                { label: 'Center', value: 'center' },
                { label: 'Top', value: 'top' },
                { label: 'Bottom', value: 'bottom' },
                { label: 'Left', value: 'left' },
                { label: 'Right', value: 'right' },
              ],
            },

            imageOpacity: {
              type: 'text',
              label: 'Image Opacity (0–1)',
            },
          };
        }

        return fields;
      },

      defaultProps: {
        backgroundType: 'color',
        background: '#0D6EFD',
        padding: '20px',
        radius: '12px',
      },

      render: ({
        slot,
        backgroundType,
        backgroundColor,
        backgroundImage,
        backgroundSize,
        backgroundRepeat,
        backgroundPosition,
        imageOpacity,
        padding,
        radius,
        editMode,
      }) => {
        const Content = slot;

        const style = {
          borderRadius: radius,
          minHeight: '100%',
          overflow: 'hidden',
        };

        if (!editMode) {
          style.minWidth = '350px';
        }

        if (backgroundType === 'color' || backgroundType === 'both') {
          style.background = backgroundColor;
        }

        if (backgroundType === 'image' || backgroundType === 'both') {
          style.backgroundImage = backgroundImage ? `url(${backgroundImage})` : undefined;
          style.backgroundSize = backgroundSize || 'cover';
          style.backgroundRepeat = backgroundRepeat || 'no-repeat';
          style.backgroundPosition = backgroundPosition || 'center';

          if (imageOpacity) {
            style.position = 'relative';
          }
        }

        return (
          <div style={style}>
            {backgroundType !== 'color' && imageOpacity && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: backgroundColor || '#000',
                  opacity: imageOpacity,
                  pointerEvents: 'none',
                }}
              />
            )}
            <Content
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                padding,

                overflow: 'hidden',
              }}
            />
          </div>
        );
      },
    },
    Flex: {
      label: 'Flex',
      inline: true,

      fields: {
        height: {
          type: 'text',
          label: 'height (e.g. 200px)',
        },
        padding: {
          type: 'text',
          label: 'Padding (e.g. 12px)',
        },

        direction: {
          type: 'select',
          label: 'Flex Direction',
          options: [
            { label: 'Row', value: 'row' },
            { label: 'Column', value: 'column' },
          ],
          defaultValue: 'row',
        },

        justify: {
          type: 'select',
          label: 'Justify Content',
          options: [
            { label: 'Start', value: 'flex-start' },
            { label: 'Center', value: 'center' },
            { label: 'End', value: 'flex-end' },
            { label: 'Space Between', value: 'space-between' },
            { label: 'Space Around', value: 'space-around' },
            { label: 'Space Evenly', value: 'space-evenly' },
          ],
          defaultValue: 'flex-start',
        },

        align: {
          type: 'select',
          label: 'Align Items',
          options: [
            { label: 'Start', value: 'flex-start' },
            { label: 'Center', value: 'center' },
            { label: 'End', value: 'flex-end' },
            { label: 'Stretch', value: 'stretch' },
          ],
          defaultValue: 'center',
        },

        gap: {
          type: 'text',
          label: 'Gap (e.g. 8px)',
        },

        shrinkMode: {
          type: 'select',
          label: 'Shrink To Content',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Height Only', value: 'height' },
            { label: 'Width Only', value: 'width' },
            { label: 'Both', value: 'both' },
          ],
          defaultValue: 'none',
        },

        content: {
          type: 'slot',
          label: 'Inner Content',
        },
      },

      defaultProps: {
        padding: '0px',
        direction: 'row',
        justify: 'space-between',
        align: 'center',
        gap: '8px',
        shrinkMode: 'none',
      },

      render: ({
        content,
        height,
        padding,
        direction,
        justify,
        align,
        gap,
        shrinkMode,
        puck,
        editMode,
      }) => {
        const Slot = content;

        const style = {
          display: 'flex',
          flexDirection: direction,
          justifyContent: justify,
          alignItems: align,
          gap,
          padding,
          height,
        };

        if (editMode) {
          if (shrinkMode === 'height') {
            style.height = height || 'fit-content';
          } else if (shrinkMode === 'width') {
            style.width = 'fit-content';
          } else if (shrinkMode === 'both') {
            style.height = 'fit-content';
            style.width = 'fit-content';
          } else {
            style.height = '150px';
          }
        }

        return <Slot ref={puck.dragRef} style={style} />;
      },
    },

    RouterButton: {
      label: 'Cashin Button',
      fields: {
        label: { type: 'text', label: 'Label' },
        width: { type: 'text', label: 'Width' },
        backgroundColor: { type: 'text', label: 'Background Color' },
        color: { type: 'text', label: 'Color' },
        radius: { type: 'text', label: 'Rounded' },
        padding: { type: 'text', label: 'Padding' },
        variant: {
          type: 'radio',
          label: 'Variant',
          options: [
            { label: 'Text', value: 'text' },
            { label: 'Contained', value: 'contained' },

            { label: 'Outlined', value: 'outlined' },
          ],
          defaultValue: 'text',
        },
      },
      defaultProps: {
        label: 'Cash In',
        backgroundColor: '#0050C8',
        color: '#FFFFFF',
        padding: '12px 24px',
        radius: ' 10px',
        width: '96px',
        variant: 'outlined',
      },
      render: (props) => <RouterButton {...props} />,
    },

    Body: {
      label: 'Sentence',
      inline: true,
      fields: {
        inlines: {
          type: 'slot',
          label: 'Inline Content',
        },
        align: {
          type: 'select',
          label: 'Alignment',
          options: [
            {
              value: 'left',
              label: 'Left',
            },
            {
              value: 'center',
              label: 'Center',
            },
            {
              value: 'right',
              label: 'Right',
            },
          ],
        },
        spacing: {
          type: 'text',
          label: 'Line Spacing (e.g. 4px)',
        },
        height: {
          type: 'text',
          label: 'height (e.g. 300px)',
        },
        width: {
          type: 'text',
          label: 'width (e.g. fit-content, 100%)',
        },
      },
      defaultProps: {
        align: 'left',
        spacing: '1.4em',
        height: '6rem',
        width: '100%',
      },
      render: ({ inlines, align, spacing, height, width, puck }) => {
        const Inlines = inlines;
        return (
          <Inlines
            ref={puck.dragRef}
            style={{
              height,
              width,
              textAlign: align,
              lineHeight: spacing,
            }}
          />
        );
      },
    },
    Icon: {
      label: 'Image',
      inline: true,

      resolveFields: () => {
        const base = {
          imageUrl: {
            type: 'text',
            label: 'Image URL',
          },
          width: { type: 'text', label: 'Width (e.g. 24px)' },
          height: { type: 'text', label: 'Height (e.g. 24px)' },

          rotate: { type: 'text', label: 'Rotate (deg)' },
          opacity: { type: 'text', label: 'Opacity (0–1)' },
        };

        return base;
      },

      defaultProps: {
        width: '24px',
        height: '24px',
        color: '#ffffff',
        margin: '0',
        rotate: '0deg',
        opacity: '1',
      },

      render: ({ imageUrl, height, width, rotate, opacity, puck }) => {
        const iconStyle = {
          width,
          height,
          transform: `rotate(${rotate})`,
          opacity: opacity ? Number(opacity) : 1,
        };

        if (!imageUrl)
          return (
            <span ref={puck.dragRef} style={iconStyle}>
              ?
            </span>
          );

        return (
          <img
            ref={puck.dragRef}
            src={imageUrl}
            alt="image"
            style={{
              ...iconStyle,
            }}
          />
        );
      },
    },
    Timeline: {
      label: 'Timeline',
      inline: true,

      resolveFields: () => {
        const fields = {
          startDate: {
            type: 'custom',
            label: 'Start Date',
            render: ({ value, label, onChange }) => {
              const { form, setForm } = useCampaign();
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600 }}>{label}</label>
                  <DynamicDatePicker
                    minDate={moment()}
                    name="startDate"
                    value={moment(value || form.startDate)}
                    onChange={(e) => {
                      onChange(moment(e.value).toISOString());
                      setForm((prev) => ({ ...prev, startDate: e.value }));
                    }}
                    PickerComponent={DatePicker}
                  />
                </div>
              );
            },
          },
          endDate: {
            type: 'custom',
            label: 'End Date',
            render: ({ value, label, onChange }) => {
              const { form, setForm } = useCampaign();
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600 }}>{label}</label>
                  <DynamicDatePicker
                    minDate={moment()}
                    name="endDate"
                    value={moment(value || form.endDate)}
                    onChange={(e) => {
                      onChange(moment(e.value).toISOString());
                      setForm((prev) => ({ ...prev, endDate: e.value }));
                    }}
                    PickerComponent={DatePicker}
                  />
                </div>
              );
            },
          },
          dateFormat: {
            type: 'select',
            label: 'Format',
            options: [
              { label: 'DD MMM YY', value: 'dd-mmm-yy' },
              { label: 'MMM DD, YYYY', value: 'mmm-dd-yyyy' },
              { label: 'YYYY-MM-DD', value: 'iso' },
            ],
          },

          color: { type: 'text', label: 'Text Color' },
          fontSize: { type: 'text', label: 'Font Size' },
        };

        return fields;
      },

      defaultProps: {
        dateFormat: 'dd-mmm-yy',
        fontSize: '13px',
        color: '#000000',
      },

      render: ({ dateFormat, color, fontSize, puck, startDate, endDate }) => {
        const { form } = useCampaign();

        const s = formatCampaignDate(form.startDate || startDate, dateFormat);
        const e = formatCampaignDate(form.endDate || endDate, dateFormat);

        return (
          <span
            ref={puck.dragRef}
            style={{
              color,
              fontSize,
              fontWeight: 500,
              width: 'fit-content',
            }}
          >
            {s} - {e}
          </span>
        );
      },
    },
    Text: {
      type: 'text',
      label: 'Text',
      contentEditable: true,
      inline: true,

      resolveFields: (data) => {
        const decoration = data.props.decoration || [];

        const fields = {
          decoration: {
            type: 'custom',
            label: 'Decoration',
            render: ({ value = [], onChange }) => {
              const toggle = (key) => {
                if (value.includes(key)) {
                  onChange(value.filter((v) => v !== key));
                } else {
                  onChange([...value, key]);
                }
              };

              const Button = ({ id, label }) => {
                const active = value.includes(id);

                return (
                  <button
                    type="button"
                    onClick={() => toggle(id)}
                    style={{
                      padding: '6px 10px',
                      borderRadius: '6px',
                      border: 'none',
                      background: active ? '#892331' : '#F0F0DB',
                      color: active ? '#fff' : '#30364F',
                      cursor: 'pointer',
                      fontWeight: active ? 'bold' : 'normal',
                    }}
                  >
                    {label}
                  </button>
                );
              };

              return (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <Button id="bold" label="B" />
                  <Button id="italic" label="I" />
                  <Button id="underline" label="U" />
                  <Button id="strike" label="S" />
                  <Button id="super" label="Sup" />
                </div>
              );
            },
          },

          text: { type: 'text', label: 'Text' },
          color: { type: 'text', label: 'Text Color' },
          fontSize: { type: 'text', label: 'Font Size' },
        };

        if (decoration.includes('underline')) {
          fields.underlineStyle = {
            type: 'select',
            label: 'Underline Style',
            options: ['solid', 'dashed', 'dotted', 'double'],
          };

          fields.underlineColor = {
            type: 'text',
            label: 'Underline Color',
          };
        }

        if (decoration.includes('strike')) {
          fields.strikeColor = {
            type: 'text',
            label: 'Strike Color',
          };

          fields.strikeThickness = {
            type: 'text',
            label: 'Strike Thickness (e.g. 2px)',
          };
        }

        if (decoration.includes('super')) {
          fields.superOffset = {
            type: 'text',
            label: 'Super Offset (e.g. -4px)',
          };
        }

        return fields;
      },

      defaultProps: {
        decoration: [],
        fontSize: '16px',
        color: '#000000',
        text: 'Sample text',
      },

      render: ({
        text,
        fontSize,
        color,
        decoration = [],
        underlineStyle,
        underlineColor,
        strikeColor,
        strikeThickness,
        superOffset,
        puck,
      }) => {
        const style = {
          fontSize: fontSize || '16px',
          color: color || '#FFF',
          width: 'fit-content',
        };

        if (decoration.includes('bold')) {
          style.fontWeight = 'bold';
        }

        if (decoration.includes('italic')) {
          style.fontStyle = 'italic';
        }

        if (decoration.includes('underline')) {
          style.textDecoration = `${underlineStyle || 'solid'} underline`;
          style.textDecorationColor = underlineColor || color;
        }

        if (decoration.includes('strike')) {
          const existing = style.textDecoration || '';
          style.textDecoration = `${existing} line-through`.trim();
          style.textDecorationColor = strikeColor || color;
          style.textDecorationThickness = strikeThickness || '1px';
        }

        if (decoration.includes('super')) {
          style.position = 'relative';
          style.top = superOffset || '-4px';
          style.verticalAlign = 'super';
          style.fontSize = fontSize || '12px';
        }

        return (
          <span ref={puck.dragRef} style={style}>
            {text}
          </span>
        );
      },
    },

    Link: {
      type: 'text',
      label: 'Link',
      contentEditable: true,
      inline: true,

      fields: {
        text: { type: 'text', label: 'Label' },

        url: { type: 'text', label: 'Target URL' },

        newTab: {
          type: 'radio',
          label: 'Open in',
          options: [
            { label: 'Same tab', value: '_self' },
            { label: 'New tab', value: '_blank' },
          ],
        },

        color: { type: 'text', label: 'Text Color' },
        fontSize: { type: 'text', label: 'Font Size' },
        underline: {
          type: 'select',
          label: 'Underline Style',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Solid', value: 'solid' },
            { label: 'Dashed', value: 'dashed' },
            { label: 'Dotted', value: 'dotted' },
          ],
        },
      },

      defaultProps: {
        text: 'terms & conditions',
        fontSize: '13px',
        url: 'https://example.com',
        newTab: '_blank',
        color: '#0000FF',
        underline: 'solid',
      },

      render: ({ text, url, newTab, color, fontSize, underline, puck }) => {
        return (
          <a
            ref={puck.dragRef}
            href={url}
            target={newTab}
            rel={newTab === '_blank' ? 'noopener noreferrer' : undefined}
            style={{
              color,
              fontSize,

              textDecoration: underline === 'none' ? 'none' : `${underline} underline`,
              cursor: 'pointer',
              width: 'fit-content',
              display: 'inline-block',
            }}
          >
            {text}
          </a>
        );
      },
    },
  },

  root: {
    render: ({ children, editMode }) => {
      return (
        <div
          style={{
            background: 'white',
            width: '100%',
            fontFamily: '"Poppins',
            ...(editMode
              ? { minHeight: '170px', display: 'flex', justifyContent: 'center', padding: '20px' }
              : {}),
          }}
        >
          {children}
        </div>
      );
    },
  },
};
