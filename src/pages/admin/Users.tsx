import { useEffect, useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { Users, ShieldCheck, UserCog, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const AdminUsers = () => {
  const [users, setUsers] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (profiles) {
      const usersWithRoles = await Promise.all(
        profiles.map(async (profile) => {
          const { data: roleData } = await supabase
            .from('user_roles')
            .select('role, id')
            .eq('user_id', profile.user_id)
            .single();

          return {
            ...profile,
            role: roleData?.role || 'citizen',
            roleId: roleData?.id,
          };
        })
      );

      setUsers(usersWithRoles);
    }
  };

  const updateUserRole = async (userId: string, roleId: string, newRole: 'admin' | 'agent' | 'citizen') => {
    const { error } = await supabase
      .from('user_roles')
      .update({ role: newRole })
      .eq('id', roleId);

    if (error) {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le rôle",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Succès",
        description: "Rôle mis à jour avec succès",
      });
      fetchUsers();
    }
  };

  const getRoleBadge = (role: string) => {
    const variants: Record<string, { variant: any; label: string; icon: any }> = {
      admin: { variant: 'destructive', label: 'Administrateur', icon: ShieldCheck },
      agent: { variant: 'default', label: 'Agent', icon: UserCog },
      citizen: { variant: 'secondary', label: 'Citoyen', icon: User },
    };
    return variants[role] || variants.citizen;
  };

  const getRoleIcon = (role: string) => {
    const roleInfo = getRoleBadge(role);
    const Icon = roleInfo.icon;
    return <Icon className="h-5 w-5" />;
  };

  return (
    <Layout>
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Gestion des utilisateurs</h1>
            <p className="text-muted-foreground mt-1">
              {users.length} utilisateur{users.length > 1 ? 's' : ''} inscrit{users.length > 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Stats by role */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-l-4 border-l-destructive">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Administrateurs
                </CardTitle>
                <ShieldCheck className="h-5 w-5 text-destructive" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {users.filter(u => u.role === 'admin').length}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-primary">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Agents
                </CardTitle>
                <UserCog className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {users.filter(u => u.role === 'agent').length}
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-secondary">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Citoyens
                </CardTitle>
                <Users className="h-5 w-5 text-secondary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {users.filter(u => u.role === 'citizen').length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Users list */}
        <div className="space-y-4">
          {users.map((user) => (
            <Card key={user.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center">
                      {getRoleIcon(user.role)}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-foreground">{user.full_name}</h3>
                      <div className="flex items-center gap-3 mt-2">
                        <Select 
                          value={user.role} 
                          onValueChange={(value) => updateUserRole(user.user_id, user.roleId, value as 'admin' | 'agent' | 'citizen')}
                        >
                          <SelectTrigger className="w-[180px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="citizen">Citoyen</SelectItem>
                            <SelectItem value="agent">Agent</SelectItem>
                            <SelectItem value="admin">Administrateur</SelectItem>
                          </SelectContent>
                        </Select>
                        {user.district && (
                          <span className="text-sm text-muted-foreground">
                            {user.district}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    <div>Inscrit le</div>
                    <div className="font-medium text-foreground">
                      {new Date(user.created_at).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                </div>

                {user.phone && (
                  <div className="mt-4 pt-4 border-t text-sm text-muted-foreground">
                    Téléphone: {user.phone}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default AdminUsers;
