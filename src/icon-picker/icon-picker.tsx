import {AddIcon} from '@sanity/icons/Add'
import {TrashIcon} from '@sanity/icons/Trash'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Button, Card, Flex} from '@sanity/ui'
import {type ReactElement, Suspense, useMemo, useState} from 'react'
import {type ObjectInputProps, set, setIfMissing, unset} from 'sanity'

import type {IconObject, ProviderConfiguration} from '../types'
import {IconDialog} from './icon-dialog'

export const IconPicker = ({
  schemaType,
  value,
  readOnly,
  onChange,
  configurations,
}: ObjectInputProps<{
  provider?: string | null
  name?: string | null
} | null> & {configurations: ProviderConfiguration[]}): ReactElement => {
  const [dialogOpen, setDialogOpen] = useState(false)

  const selectedIcon = useMemo(() => {
    if (!value?.name || !value.provider) return null
    const icon = configurations
      .find((c) => c.provider === value.provider)
      ?.icons()
      .find((i) => i.name === value.name)
    if (!icon) return null
    return {...icon, provider: value.provider}
  }, [value, configurations])

  const unsetIcon = () => {
    return onChange(unset())
  }

  const setIcon = (icon: IconObject) => {
    if (selectedIcon?.name === icon.name && selectedIcon.provider === icon.provider) {
      return unsetIcon()
    }
    return onChange([
      setIfMissing({
        _type: schemaType.name,
      }),
      set(icon.name, ['name']),
      set(icon.provider, ['provider']),
    ])
  }

  const openDialog = () => setDialogOpen(true)

  return (
    <Card>
      <Flex gap={2}>
        {selectedIcon ? (
          <Button
            aria-label={`Change icon: ${selectedIcon.name}`}
            title={selectedIcon.name}
            disabled={readOnly}
            icon={<Suspense>{selectedIcon.component()}</Suspense>}
            mode="ghost"
            onClick={openDialog}
          />
        ) : (
          <Button
            disabled={readOnly}
            icon={value?.name ? WarningOutlineIcon : AddIcon}
            mode="ghost"
            tone={value?.name ? 'caution' : 'default'}
            text={value?.name ? `Icon not found: ${value.name}` : 'Add icon'}
            onClick={openDialog}
          />
        )}
        {value?.name ? (
          <Button
            disabled={readOnly}
            icon={TrashIcon}
            mode="ghost"
            tone="critical"
            text="Remove Icon"
            onClick={unsetIcon}
          />
        ) : null}
      </Flex>
      {dialogOpen ? (
        <IconDialog
          configurations={configurations}
          selectedIcon={selectedIcon}
          onClose={() => setDialogOpen(false)}
          onSelect={(icon) => {
            setIcon(icon)
            setDialogOpen(false)
          }}
        />
      ) : null}
    </Card>
  )
}
