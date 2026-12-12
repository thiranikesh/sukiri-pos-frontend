import PageHeader from '@/components/common/PageHeader'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import SettingsForm from '@/pages/settings/components/SettingsForm'
import TableManager from '@/pages/settings/components/TableManager'

export default function SettingsPage() {
  return (
    <div className="space-y-6 p-6">
      <PageHeader title="Settings" description="Hotel details, tax, service charge, delivery fee and tables." />
      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">Hotel & charges</TabsTrigger>
          <TabsTrigger value="tables">Tables</TabsTrigger>
        </TabsList>
        <TabsContent value="general" className="mt-4">
          <SettingsForm />
        </TabsContent>
        <TabsContent value="tables" className="mt-4">
          <TableManager />
        </TabsContent>
      </Tabs>
    </div>
  )
}
