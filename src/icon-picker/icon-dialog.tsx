import {Dialog, Flex, Spinner, Tab, TabList, TabPanel} from '@sanity/ui'
import {type ReactElement, useState, useTransition} from 'react'

import type {IconObject, ProviderConfiguration} from '../types'
import {Results} from './results'
import {SearchBar} from './search-bar'

export const IconDialog = ({
  configurations,
  selectedIcon,
  onClose,
  onSelect,
}: {
  configurations: ProviderConfiguration[]
  selectedIcon: IconObject | null
  onClose: () => void
  onSelect: (icon: IconObject) => void
}): ReactElement => {
  const [query, setQuery] = useState('')
  const [filterQuery, setFilterQuery] = useState('')
  const [isPending, startTransition] = useTransition()
  const [currentTab, setCurrentTab] = useState(selectedIcon?.provider ?? configurations[0].provider)

  const onQueryChange = (inputValue: string) => {
    setQuery(inputValue)
    startTransition(() => {
      setFilterQuery(inputValue)
    })
  }

  return (
    <Dialog onClose={onClose} id="icon-dialog" header="Icon Picker" zOffset={1000}>
      <Flex direction="column" gap={2} padding={1}>
        <SearchBar value={query} onChange={onQueryChange} />
        {configurations.length > 1 ? (
          <TabList gap={2}>
            {configurations.map((c) => (
              <Tab
                aria-controls={`${c.provider}-panel`}
                key={c.provider}
                id={c.provider}
                label={c.title}
                onClick={() => setCurrentTab(c.provider)}
                selected={currentTab === c.provider}
              />
            ))}
          </TabList>
        ) : null}
        {isPending ? (
          <Flex justify="center" align="center" style={{width: '100%', height: 400}}>
            <Spinner />
          </Flex>
        ) : (
          configurations.map((c) => (
            <TabPanel
              key={c.provider}
              aria-labelledby={c.provider}
              id={`${c.provider}-panel`}
              hidden={currentTab !== c.provider}
            >
              {currentTab === c.provider ? (
                <Results
                  configuration={c}
                  query={filterQuery}
                  selectedIcon={selectedIcon}
                  onSelect={onSelect}
                />
              ) : null}
            </TabPanel>
          ))
        )}
      </Flex>
    </Dialog>
  )
}
