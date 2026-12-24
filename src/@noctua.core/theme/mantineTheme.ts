import {
  createTheme,
  Button,
  TextInput,
  Textarea,
  Select,
  Checkbox,
  Menu,
  Modal,
  Popover,
  ActionIcon,
  Tooltip,
  type MantineColorsTuple,
} from '@mantine/core'
import { noctuaColors } from './palette'

const primary: MantineColorsTuple = [
  noctuaColors.noctuadark[50],
  noctuaColors.noctuadark[100],
  noctuaColors.noctuadark[200],
  noctuaColors.noctuadark[300],
  noctuaColors.noctuadark[400],
  noctuaColors.noctuadark[500],
  noctuaColors.noctuadark[600],
  noctuaColors.noctuadark[700],
  noctuaColors.noctuadark[800],
  noctuaColors.noctuadark[900],
]

const accent: MantineColorsTuple = [
  noctuaColors.noctuaAccent[50],
  noctuaColors.noctuaAccent[100],
  noctuaColors.noctuaAccent[200],
  noctuaColors.noctuaAccent[300],
  noctuaColors.noctuaAccent[400],
  noctuaColors.noctuaAccent[500],
  noctuaColors.noctuaAccent[600],
  noctuaColors.noctuaAccent[700],
  noctuaColors.noctuaAccent[800],
  noctuaColors.noctuaAccent[900],
]

export const mantineTheme = createTheme({
  primaryColor: 'primary',
  primaryShade: 5,
  colors: { primary, accent },
  defaultRadius: 'lg',
  fontFamily:
    '"Atkinson Hyperlegible Next", -apple-system, BlinkMacSystemFont, "Segoe UI", Oxygen, Ubuntu, Cantarell, sans-serif',
  fontSizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
  },
  headings: {
    fontWeight: '500',
  },
  components: {
    Button: Button.extend({
      defaultProps: {
        size: 'xs',
        radius: 'xl',
      },
      styles: {
        root: { textTransform: 'none', fontWeight: 700 },
      },
    }),
    ActionIcon: ActionIcon.extend({
      defaultProps: {
        variant: 'subtle',
        color: 'gray',
      },
    }),
    TextInput: TextInput.extend({
      defaultProps: {
        size: 'xs',
      },
    }),
    Textarea: Textarea.extend({
      defaultProps: {
        size: 'xs',
      },
    }),
    Select: Select.extend({
      defaultProps: {
        size: 'xs',
        allowDeselect: false,
        comboboxProps: { withinPortal: true },
      },
    }),
    Checkbox: Checkbox.extend({
      defaultProps: {
        size: 'sm',
      },
      // Inside the Noctua shell, Bootstrap 3's global `input[type="checkbox"]
      // { margin: 4px 0 0 }` outranks Mantine's single-class rule and drops the
      // box 4px below the tick, which stays put; its `label { font-weight: bold;
      // margin-bottom: 5px }` bolds the label and lifts it (#139). Inline styles
      // win over both.
      styles: {
        input: { margin: 0 },
        label: { fontWeight: 'normal', marginBottom: 0 },
      },
    }),
    Tooltip: Tooltip.extend({
      defaultProps: {
        withArrow: true,
        openDelay: 200,
        transitionProps: { transition: 'fade', duration: 150 },
      },
    }),
    Menu: Menu.extend({
      defaultProps: { shadow: 'md' },
    }),
    Popover: Popover.extend({
      defaultProps: { shadow: 'md' },
    }),
    Modal: Modal.extend({
      defaultProps: {
        withCloseButton: false,
        padding: 0,
        radius: 28,
        overlayProps: { color: '#0b3b3c', backgroundOpacity: 0.55, blur: 2 },
        transitionProps: { transition: 'pop', duration: 150 },
      },
    }),
  },
})
