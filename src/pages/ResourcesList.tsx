import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createResource, deleteResource, listResources } from '../api/resources'
import type { Resource } from '../api/resources'
import { Input, Button, Card, Badge } from '../design-system'
import { useModal } from '../contexts/ModalContext'
import { theme } from '../design-system/theme/theme'

export default function ResourcesList() {
  const [items, setItems] = useState<Resource[]>([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()
  const modal = useModal()

  const load = async () => {
    setLoading(true)
    try {
      const res = await listResources()
      setItems(res.items ?? [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleCreate = async () => {
    if (!name.trim()) return
    try {
      const created = await createResource(name.trim())
      setName('')
      nav(`/resources/${created.resourceId ?? created._id}`)
    } catch (err) {
      console.error(err)
      await modal.alert('Create failed')
    }
  }

  const handleDelete = async (id: string) => {
    if (!(await modal.confirm('Delete resource?'))) return
    try {
      await deleteResource(id)
      load()
    } catch (err) {
      console.error(err)
      await modal.alert('Delete failed')
    }
  }

  return (
    <div>
      <h2>Resources</h2>
      <div style={{ marginBottom: theme.spacing.md, display: 'flex', alignItems: 'center', gap: theme.spacing.sm }}>
        <Input placeholder="New resource name" value={name} onChange={(e) => setName(e.target.value)} />
        <Button onClick={handleCreate}>Create</Button>
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div style={{ display: 'grid', gap: theme.spacing.md }}>
          {items.map((resource) => (
            <Card key={resource._id ?? resource.resourceId} variant="elevated">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Link to={`/resources/${resource.resourceId ?? resource._id}`} style={{ fontWeight: 600 }}>{resource.name || resource.basicInfo?.resourceName || 'Unnamed'}</Link>
                  <div style={{ fontSize: 12, color: theme.colors.inkMuted }}>{resource.basicInfo?.resourceName ?? ''}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm }}>
                  <Badge variant={resource.status === 'draft' ? 'warning' : resource.status === 'completed' ? 'success' : 'neutral'}>{resource.status}</Badge>
                  <Button onClick={() => nav(`/resources/${resource.resourceId ?? resource._id}`)}>Open</Button>
                  <Button onClick={() => handleDelete(String(resource.resourceId ?? resource._id))} variant="secondary">Delete</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
