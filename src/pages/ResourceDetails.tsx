import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getResource } from '../api/resources'
import type { Resource } from '../api/resources'
import { Card, Badge, Button, CheckboxGroup } from '../design-system'
import { theme } from '../design-system/theme/theme'

export default function ResourceDetails() {
  const { id } = useParams()
  const nav = useNavigate()
  const [resource, setResource] = useState<Resource | null>(null)

  useEffect(() => {
    if (!id) return
    getResource(id).then(setResource).catch((e) => console.error(e))
  }, [id])

  if (!id) return <div>No id</div>

  return (
    <div>
      <Button onClick={() => nav(-1)} style={{ marginBottom: theme.spacing.md }}>Back</Button>
      <h2>Resource Details</h2>
      {!resource ? (
        <div>Loading...</div>
      ) : (
        <Card variant="elevated">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{fontSize: '18px' }}>
                <strong>{resource.name}</strong>
              </div>
              <div style={{ color: theme.colors.inkMuted }}>{resource.basicInfo?.resourceName ?? ''}</div>
            </div>
             <Badge variant={resource.status === 'draft' ? 'warning' : resource.status === 'completed' ? 'success' : 'neutral'}>{resource.status}</Badge>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.md, marginTop: theme.spacing.md }}>
            <section>
              <h3 style={{ marginTop: 0 }}>Basic Info</h3>
              <div><strong>Resource name:</strong> {resource.basicInfo.resourceName || <em>—</em>}</div>
              <div><strong>Owner:</strong> {resource.basicInfo.owner || <em>—</em>}</div>
              <div><strong>Email:</strong> {resource.basicInfo.email || <em>—</em>}</div>
              <div style={{ marginTop: theme.spacing.sm }}><strong>Description:</strong>
                <div style={{ marginTop: theme.spacing.xs }}>{resource.basicInfo.description || <em>—</em>}</div>
              </div>
              <div style={{ marginTop: theme.spacing.sm }}><strong>Priority:</strong> {resource.basicInfo.priority || <em>—</em>}</div>
            </section>

            <section>
              <h3 style={{ marginTop: 0 }}>Project Details</h3>
              <div><strong>Project name:</strong> {resource.projectDetails.projectName || <em>—</em>}</div>
              <div><strong>Budget:</strong> {resource.projectDetails.budget || <em>—</em>}</div>
              <div><strong>Category:</strong> {resource.projectDetails.category || <em>—</em>}</div>
              <div style={{ marginTop: theme.spacing.sm }}>
                <CheckboxGroup
                  label="Team members"
                  options={['FE devs','BE devs','Designer','Data Eng','Product Owner']}
                  value={(Array.isArray(resource.projectDetails.options) ? resource.projectDetails.options : []) as string[]}
                  disabled
                  onChange={() => { /* read-only display */ }}
                />
              </div>
            </section>
          </div>

          <div style={{ marginTop: theme.spacing.md, fontSize: 12, color: theme.colors.inkMuted }}>
            <div>Created: {resource.createdAt ? new Date(resource.createdAt).toLocaleString() : <em>—</em>}</div>
            <div>Updated: {resource.updatedAt ? new Date(resource.updatedAt).toLocaleString() : <em>—</em>}</div>
          </div>
        </Card>
      )}
    </div>
  )
}
