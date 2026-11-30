import {
  Button, Checkbox, Choice, ChoiceLabel, Kbd, Popover, PopoverContent, PopoverDescription, PopoverFooter, PopoverHeader, PopoverTitle, PopoverTrigger,
  SearchIcon, SettingsIcon, SlidersIcon, Stack, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, IconButton, PopoverClose,
} from '@void-ds/react';

export function Filters() {
  return (
    <Popover>
      <PopoverTrigger asChild><Button variant="secondary"><SlidersIcon />Filters</Button></PopoverTrigger>
      <PopoverContent align="start" aria-label="Filters">
        <PopoverHeader>
          <PopoverTitle>Filter results</PopoverTitle>
          <PopoverDescription>Applies to search and lists.</PopoverDescription>
        </PopoverHeader>
        <Stack gap={3}>
          <Choice><Checkbox defaultChecked /><ChoiceLabel>Published only</ChoiceLabel></Choice>
          <Choice><Checkbox /><ChoiceLabel>Created by me</ChoiceLabel></Choice>
        </Stack>
        <PopoverFooter>
          <Button variant="ghost" tone="neutral" size="sm">Reset</Button>
          <PopoverClose asChild><Button size="sm">Apply</Button></PopoverClose>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}

export function Tooltips() {
  return (
    <TooltipProvider>
      <div className="docs-row">
        <Tooltip>
          <TooltipTrigger asChild><IconButton variant="secondary" aria-label="Search"><SearchIcon /></IconButton></TooltipTrigger>
          <TooltipContent>Search <Kbd>⌘</Kbd><Kbd>K</Kbd></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild><IconButton variant="ghost" tone="neutral" aria-label="Settings"><SettingsIcon /></IconButton></TooltipTrigger>
          <TooltipContent side="bottom">Settings</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
