import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getResource, provisionResource, isBasicInfoComplete, isProjectDetailsComplete } from '../api/resources'
import type { Resource } from '../api/resources'
import { Card, Button, Badge } from '../design-system'
import { theme } from '../design-system/theme/theme'
import { useModal } from '../contexts/ModalContext'

export default function ResourceOverview() {
  const { id } = useParams()
  const nav = useNavigate()
  const [resource, setResource] = useState<Resource | null>(null)
  const [loading, setLoading] = useState(false)
  const modal = useModal()

  const load = async () => {
    if (!id) return
    setLoading(true)
    try {
      const res = await getResource(id)
      setResource(res)
    } catch (err) {
      console.error(err)
      await modal.alert('Failed loading resource')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [id])

  if (!id) return <div>No id</div>

  const basicComplete = isBasicInfoComplete(resource?.basicInfo)
  const projectComplete = isProjectDetailsComplete(resource?.projectDetails)
  const canProvision = resource?.status === 'draft' && basicComplete && projectComplete

  const handleProvision = async () => {
    if (!id) return
    if (!(await modal.confirm('Provision resource (mark completed)?'))) return
    try {
      await provisionResource(id)
      await load()
    } catch (err) {
      console.error(err)
      await modal.alert('Provision failed')
    }
  }

  return (
    <div>
      <Button onClick={() => nav('/resources')} style={{ marginBottom: theme.spacing.md }}>Back</Button>
      <h2>Resource Overview</h2>
      {loading || !resource ? (
        <div>Loading...</div>
      ) : (
        <Card variant="elevated">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '18px', fontWeight: 600 }}>{resource.name}</div>
              <div style={{ color: theme.colors.inkMuted }}>{resource.basicInfo?.resourceName ?? ''}</div>
            </div>
           <Badge variant={resource.status === 'draft' ? 'warning' : resource.status === 'completed' ? 'success' : 'neutral'}>{resource.status}</Badge>
          </div>

          <h3 style={{ marginTop: theme.spacing.md }}>Modules</h3>
          <div style={{ display: 'grid', gap: theme.spacing.sm }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>Basic Info</strong> — <span style={{ color: basicComplete ? theme.colors.success : theme.colors.warning, fontWeight: 600 }}>{basicComplete ? 'Complete' : 'Incomplete'}</span>
              </div>
              <div>
                <Link to={`/resources/${id}/basic-info`}>
                  <Button size="small">Edit</Button>
                </Link>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>Project Details</strong> — <span style={{ color: projectComplete ? theme.colors.success : theme.colors.warning, fontWeight: 600 }}>{projectComplete ? 'Complete' : 'Incomplete'}</span>
              </div>
              <div>
                {resource?.status === 'draft' && !basicComplete ? (
                  <span style={{ color: theme.colors.inkMuted }}>Locked until Basic Info complete</span>
                ) : (
                  <Link to={`/resources/${id}/project-details`}>
                    <Button size="small">Edit</Button>
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div style={{ marginTop: theme.spacing.md, display: 'flex', gap: theme.spacing.sm }}>
            <Button onClick={() => nav(`/resources/${id}/details`)}>View Details</Button>
            <Button onClick={handleProvision} disabled={!canProvision}>Provision</Button>
          </div>
        </Card>
      )}
    </div>
  )
}
