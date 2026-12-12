import {Button, Flex, Grid, Text} from '@sanity/ui'
import {useVirtualizer} from '@tanstack/react-virtual'
import {type ReactElement, Suspense, useMemo, useRef} from 'react'

import type {IconObject, ProviderConfiguration} from '../types'
import {listToMatrix} from './utils'

const COLUMNS = 4

export const Results = ({
  configuration,
  query,
  selectedIcon,
  onSelect,
}: {
  configuration: ProviderConfiguration
  query: string
  selectedIcon: IconObject | null
  onSelect: (icon: IconObject) => void
}): ReactElement => {
  const {provider} = configuration
  const icons = useMemo(() => configuration.icons(), [configuration])
  const filteredIcons = useMemo(() => {
    const lowercaseQuery = query.trim().toLowerCase()
    if (!lowercaseQuery) return icons
    return icons.filter((icon) =>
      [icon.name, ...(icon.tags ?? [])].some((term) => term.toLowerCase().includes(lowercaseQuery)),
    )
  }, [icons, query])

  const parentRef = useRef<HTMLDivElement>(null)
  const grid = useMemo(() => {
    return listToMatrix(filteredIcons, COLUMNS)
  }, [filteredIcons])
  // oxlint-disable-next-line react/incompatible-library
  const rowVirtualizer = useVirtualizer({
    gap: 8,
    count: grid.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 25,
    overscan: 5,
  })

  if (filteredIcons.length === 0) {
    return (
      <Flex justify="center" align="center" style={{height: 400}}>
        <Text muted>No icons found</Text>
      </Flex>
    )
  }

  return (
    <div ref={parentRef} style={{position: 'relative', height: 400, overflowY: 'auto'}}>
      <Flex
        direction={'column'}
        gap={2}
        padding={0}
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
          position: 'relative',
          width: '100%',
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const rowIcons = grid[virtualRow.index]
          if (!rowIcons) return null
          return (
            <Grid
              key={virtualRow.key}
              data-index={virtualRow.index}
              ref={rowVirtualizer.measureElement}
              gridTemplateColumns={COLUMNS}
              gap={2}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: 25,
                transform: `translateY(${virtualRow.start}px)`,
              }}
            >
              {rowIcons.map((icon) => (
                <Button
                  key={icon.name}
                  icon={<Suspense>{icon.component()}</Suspense>}
                  aria-label={icon.name}
                  title={icon.name}
                  selected={selectedIcon?.name === icon.name && selectedIcon.provider === provider}
                  onClick={() => onSelect({...icon, provider})}
                  mode="ghost"
                  tone="default"
                  paddingX={2}
                  paddingY={1}
                />
              ))}
            </Grid>
          )
        })}
      </Flex>
    </div>
  )
}
