import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, VisuallyHidden, XIcon } from '@void-ds/react';

const meta = { title: 'T1 Foundations/VisuallyHidden', component: VisuallyHidden } satisfies Meta<typeof VisuallyHidden>;
export default meta;
type Story = StoryObj<typeof meta>;
/** Default: the button's label is only in the accessibility tree. */
export const Default: Story = { render: () => <Button variant="ghost" tone="neutral" iconOnly aria-label="Close"><XIcon /><VisuallyHidden>Close the panel</VisuallyHidden></Button> };
