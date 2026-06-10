import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getResource, patchProjectDetails, replaceResource, isBasicInfoComplete } from '../api/resources'
import type { Resource, ProjectDetails as ProjectDetailsType } from '../api/resources'
import { Input, Select, CheckboxGroup, Button, Card } from '../design-system'
import { theme } from '../design-system/theme/theme'
import styled from 'styled-components'

const FixCheckboxClickArea = styled.div`
  input[type="checkbox"] {
    position: absolute !important;
    width: 18px !important;
    height: 18px !important;
    left: 0 !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    margin: 0 !important;
    opacity: 0 !important;
    cursor: pointer !important;
  }
  span {
    pointer-events: none;
  }
`
import { useModal } from '../contexts/ModalContext'

export default function ProjectDetails() {
  const { id } = useParams()
  const nav = useNavigate()
  const [resource, setResource] = useState<Resource | null>(null)
  const [buffer, setBuffer] = useState<Partial<ProjectDetailsType>>({})
  const [form, setForm] = useState<Partial<ProjectDetailsType> | null>(null)
  const [loading, setLoading] = useState(false)
  const modal = useModal()

  useEffect(() => {
    if (!id) return
    getResource(id).then((r) => {
      setResource(r)
      setForm(r.projectDetails ?? {})
    }).catch((e) => console.error(e))
  }, [id])

  useEffect(() => {
    if (resource?.status === 'completed') {
      setBuffer(resource.projectDetails ?? {})
    }
  }, [resource])

  if (!id) return <div>No id</div>

  const isCompleted = resource?.status === 'completed'
  const basicComplete = isBasicInfoComplete(resource?.basicInfo)

  const handleChange = (key: keyof ProjectDetailsType, value: string) => {
    if (!resource) return
    if (isCompleted) {
      setBuffer((prevBuffer) => ({ ...prevBuffer, [key]: value }))
      return
    }

    setForm((prevForm) => ({ ...(prevForm ?? {}), [key]: value }))
  }

  const TEAM_MEMBER_OPTIONS = ['FE devs','BE devs','Designer','Data Eng','Product Owner']


  const saveDraft = async () => {
    if (!resource || !id || !form) return
      if (!basicComplete && resource.status === 'draft') {
        await modal.alert('Basic Info must be completed before saving Project Details')
        return
      }
      setLoading(true)
    try {
      const payload: Partial<ProjectDetailsType> = {
        projectName: (form.projectName ?? '').toString(),
        budget: (form.budget ?? '').toString(),
        category: (form.category ?? '').toString(),
        options: (form.options as string[]) ?? [],
      }
      if (!payload.options || payload.options.length === 0) {
        await modal.alert('Select at least one team member')
        setLoading(false)
        return
      }
      const updated = await patchProjectDetails(id, payload)
      setResource(updated)
      setForm(updated.projectDetails)
      await modal.alert('Saved')
      nav(-1)
    } catch (err: any) {
      console.error(err)
      await modal.alert(err?.message ?? JSON.stringify(err) ?? 'Save failed')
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
        basicInfo: resource.basicInfo,
        projectDetails: { ...resource.projectDetails, ...(buffer as ProjectDetailsType) },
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

  const current = isCompleted ? { ...resource?.projectDetails, ...buffer } : form ?? resource?.projectDetails

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (loading) return
    if (isCompleted) {
      await submitBuffered()
    } else {
      await saveDraft()
    }
  }

  return (
    <div>
      <Button onClick={() => nav(-1)} style={{ marginBottom: theme.spacing.md }}>Back</Button>
      <h2>Project Details</h2>
      {!resource ? (
        <div>Loading...</div>
      ) : (
        <Card variant="elevated">
          <form onSubmit={handleSubmit}>
            {!basicComplete && resource?.status === 'draft' && (
              <div style={{ color: theme.colors.warning }}>Complete Basic Info first to enable Project Details</div>
            )}

            

            <Input
              label="Project name"
              value={current?.projectName ?? ''}
              disabled={!resource || (!basicComplete && resource.status === 'draft')}
              onChange={(e) => handleChange('projectName', e.target.value)}
            />

            <Input
              label="Budget"
              value={current?.budget ?? ''}
              disabled={!resource || (!basicComplete && resource.status === 'draft')}
              onChange={(e) => handleChange('budget', e.target.value)}
            />

            <Select
              label="Category"
              options={[{ value: '', label: 'Select category' }, { value: 'internal', label: 'internal' }, { value: 'external', label: 'external' }, { value: 'vendor', label: 'vendor' }]}
              value={current?.category ?? ''}
              disabled={!resource || (!basicComplete && resource.status === 'draft')}
              onChange={(e) => handleChange('category', e.target.value)}
            />

            <FixCheckboxClickArea>
              <div>
                <CheckboxGroup
                  label="Team members"
                  options={TEAM_MEMBER_OPTIONS}
                  value={((isCompleted ? (current?.options ?? []) : (form?.options ?? [])) as string[]) }
                  disabled={!resource || (!basicComplete && resource.status === 'draft')}
                  onChange={(next) => {
                    if (isCompleted) setBuffer((prevBuffer) => ({ ...prevBuffer, options: next }))
                    else setForm((prevForm) => ({ ...(prevForm ?? {}), options: next }))
                  }}
                />
              </div>
            </FixCheckboxClickArea>

            {resource?.status === 'draft' ? (
              <div style={{ marginTop: theme.spacing.md }}>
                <Button type="submit" disabled={loading || (!basicComplete && resource.status === 'draft')}>Save</Button>
                <Button type="button" onClick={() => { setForm(resource.projectDetails ?? {}) }} style={{ marginLeft: theme.spacing.sm }} disabled={loading} variant="ghost">Discard</Button>
              </div>
            ) : (
              isCompleted && (
                <div style={{ marginTop: theme.spacing.md }}>
                  <Button type="submit" disabled={loading}>Submit buffered changes</Button>
                  <Button type="button" onClick={discardBuffered} style={{ marginLeft: theme.spacing.sm }} disabled={loading} variant="ghost">Discard</Button>
                  <div style={{ marginTop: theme.spacing.sm }}>
                    <small style={{ color: theme.colors.inkMuted }}>Edits are buffered locally and will be lost on refresh until submitted.</small>
                  </div>
                </div>
              )
            )}
          </form>
        </Card>
      )}
    </div>
  )
}
