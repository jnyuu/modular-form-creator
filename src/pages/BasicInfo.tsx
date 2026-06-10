import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getResource, patchBasicInfo, replaceResource } from '../api/resources'
import type { Resource, BasicInfo as BasicInfoType } from '../api/resources'
import { Input, Select, Button, Card } from '../design-system'
import { theme } from '../design-system/theme/theme'
import { useModal } from '../contexts/ModalContext'

export default function BasicInfo() {
  const { id } = useParams()
  const nav = useNavigate()
  const [resource, setResource] = useState<Resource | null>(null)
  const [buffer, setBuffer] = useState<Partial<BasicInfoType>>({})
  const [form, setForm] = useState<Partial<BasicInfoType>>({})
  const [loading, setLoading] = useState(false)
  const modal = useModal()

  useEffect(() => {
    if (!id) return
    getResource(id).then((r) => setResource(r)).catch((e) => console.error(e))
  }, [id])

  useEffect(() => {
    if (resource?.status === 'completed') {
      setBuffer(resource.basicInfo ?? {})
      setForm(resource.basicInfo ?? {})
    }
    if (resource?.status === 'draft') {
      setForm(resource.basicInfo ?? {})
    }
  }, [resource])

  if (!id) return <div>No id</div>

  const isCompleted = resource?.status === 'completed'

  const handleChange = (key: keyof BasicInfoType, value: string) => {
    if (isCompleted) {
      setBuffer((previousBuffer) => ({ ...previousBuffer, [key]: value }))
    } else {
      setForm((previousForm) => ({ ...previousForm, [key]: value }))
    }
  }

  const showApiError = async (err: unknown) => {
    try {
      if (err instanceof Error) {
        const parsed = JSON.parse(err.message)
        if (parsed?.message) {
          await modal.alert(parsed.message)
          return
        }
      }
    } catch {}
    await modal.alert(String(err))
  }

  const saveDraft = async () => {
    if (!id) return
    setLoading(true)
    try {
      const updated = await patchBasicInfo(id, form as BasicInfoType)
      setResource(updated)
      await modal.alert('Saved')
      nav(-1)
    } catch (err) {
      console.error(err)
      showApiError(err)
    } finally {
      setLoading(false)
    }
  }

  const submitBuffered = async () => {
    if (!resource) return
    setLoading(true)
    try {
      const payload: Partial<Resource> = {
        name: resource.name,
        basicInfo: { ...resource.basicInfo, ...(buffer as BasicInfoType) },
        projectDetails: resource.projectDetails,
      }
      const updated = await replaceResource(String(resource.resourceId ?? resource._id), payload)
      setResource(updated)
      setBuffer({})
      await modal.alert('Changes persisted')
      nav(-1)
    } catch (err) {
      console.error(err)
      await modal.alert('Persist failed')
    } finally {
      setLoading(false)
    }
  }

  const discardBuffered = () => {
    setBuffer({})
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (loading) return
    if (isCompleted) {
      await submitBuffered()
    } else {
      await saveDraft()
    }
  }

  const current = isCompleted ? { ...resource?.basicInfo, ...buffer } : resource?.basicInfo

  return (
    <div>
      
      <Button onClick={() => nav(-1)} style={{ marginBottom: theme.spacing.md }}>Back</Button>
      <h2>Basic Info</h2>
      {!resource ? (
        <div>Loading...</div>
      ) : (
        <Card variant="elevated">
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: theme.spacing.sm }}>
              <div style={{ fontSize: '18px', fontWeight: 600 }}>{resource.name}</div>
              <div style={{ color: theme.colors.inkMuted }}>{resource.basicInfo?.resourceName ?? ''}</div>
            </div>

            <Input label="Owner" value={isCompleted ? current?.owner ?? '' : form?.owner ?? ''} onChange={(e) => handleChange('owner', e.target.value)} />
            <Input label="Email" value={isCompleted ? current?.email ?? '' : form?.email ?? ''} onChange={(e) => handleChange('email', e.target.value)} />
            <Input label="Description" multiline rows={3} value={isCompleted ? current?.description ?? '' : form?.description ?? ''} onChange={(e) => handleChange('description', e.target.value)} />
            <Select
              label="Priority"
              options={[{ value: '', label: 'Select priority' }, { value: 'low', label: 'low' }, { value: 'medium', label: 'medium' }, { value: 'high', label: 'high' }]}
              value={isCompleted ? current?.priority ?? '' : form?.priority ?? ''}
              onChange={(e) => handleChange('priority', e.target.value)}
            />

            {isCompleted ? (
              <div style={{ marginTop: theme.spacing.md }}>
                <Button type="submit" disabled={loading}>Submit buffered changes</Button>
                <Button type="button" onClick={discardBuffered} style={{ marginLeft: theme.spacing.sm }} disabled={loading} variant="ghost">Discard</Button>
                <div style={{ marginTop: theme.spacing.sm }}>
                  <small style={{ color: theme.colors.inkMuted }}>Edits are buffered locally and will be lost on refresh until submitted.</small>
                </div>
              </div>
            ) : (
              <div style={{ marginTop: theme.spacing.md }}>
                <Button type="submit" disabled={loading}>Save</Button>
                <Button type="button" onClick={() => setForm(resource?.basicInfo ?? {})} style={{ marginLeft: theme.spacing.sm }} disabled={loading} variant="ghost">Discard</Button>
              </div>
            )}
          </form>
        </Card>
      )}
    </div>
  )
}
