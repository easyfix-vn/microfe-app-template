import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { FileText, RefreshCw } from 'lucide-react'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@easyfix/console-ui'

type VersionNoticeProps = {
  version: string
  buildTime: string
  onRefresh: () => void
  onDismiss: () => void
}

export function VersionNotice({ version, buildTime, onRefresh, onDismiss }: VersionNoticeProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onDismiss() }}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t('version.newVersionAvailable')}</DialogTitle>
          <DialogDescription>
            v{version} ({new Date(buildTime).toLocaleString()})
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-row gap-2 sm:justify-start">
          <Button size="sm" onClick={onRefresh} className="gap-1.5">
            <RefreshCw className="h-3.5 w-3.5" />
            {t('version.refresh')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => { onDismiss(); navigate('/changelog') }}
          >
            <FileText className="h-3.5 w-3.5" />
            {t('version.changelog')}
          </Button>
          <Button variant="ghost" size="sm" onClick={onDismiss}>
            {t('version.later')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
