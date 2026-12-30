import {router} from 'expo-router';
import {useState} from 'react';
import {StyleSheet,Text,useWindowDimensions,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {AuthGate} from '../../components/auth/auth-gate';
import {AdminHeader,MobileSidebar,Sidebar} from '../../components/dashboard/admin-shell';
import {DetailPanel,DetailRow} from '../../components/dashboard/detail-panel';
import type {Section as NavigationSection} from '../../constants/dashboard';
import {colors} from '../../constants/theme';
import {useAuth} from '../../contexts/auth-context';
import {Button,driverUi as ui} from './driver-controls';
import {DriverEditor} from './driver-editor';
import {DriverManagement} from './driver-management';
import {DriverDetail} from './driver-detail';
import {DriverRegistration} from './driver-registration';

export function DriverWorkspace({registration}:{registration:boolean}){return <AuthGate><DriversContent key={registration?'registration':'management'} registration={registration}/></AuthGate>;}
function DriversContent({registration}:{registration:boolean}){
 const {session,logout}=useAuth(),user=session?.user;const {width}=useWindowDimensions();const desktop=width>=1024;
 const [account,setAccount]=useState(false),[signingOut,setSigningOut]=useState(false),[accountError,setAccountError]=useState('');
 const [collapsed,setCollapsed]=useState(false),[drawer,setDrawer]=useState(false),[editor,setEditor]=useState<{id:string|null;step?:number;readOnly?:boolean}|null>(null);
 const [revision,setRevision]=useState(0);
 const canView=!!user&&(user.isSuperAdmin||user.permissions.includes(registration?'drivers.office.register':'drivers.view'));
 const canRegister=!!user&&(user.isSuperAdmin||user.permissions.includes('drivers.office.register'));
 const active=registration?'driver-registration':'drivers';
 function navigate(section:NavigationSection){setDrawer(false);if(section===active)return;if(section==='trips'){router.push('/trips');return;}if(section==='drivers'||section==='driver-registration'){router.push(section==='drivers'?'/drivers':'/driver-registration');return;}router.push({pathname:'/dashboard',params:{section}});}
 async function signOut(){if(signingOut)return;setSigningOut(true);setAccountError('');try{await logout();router.replace('/login');}catch(error){setAccountError(error instanceof Error?error.message:'Chưa đăng xuất được.');}finally{setSigningOut(false);}}
 if(!user)return null;
 return <SafeAreaView edges={['top','left','right','bottom']} style={s.screen}><View style={s.shell}>
  {desktop&&!collapsed&&<Sidebar active={active} onNavigate={navigate} width={width>=1280?224:184}/>}
  <View style={s.workspace}><AdminHeader name={user.fullName||user.email} role={user.roleName} unread={false} onMenu={()=>desktop?setCollapsed(!collapsed):setDrawer(true)} onNotifications={user.isSuperAdmin?()=>router.push({pathname:'/dashboard',params:{section:'notifications'}}):undefined} onAccount={()=>setAccount(true)}/>
   {!canView?<View style={s.content}><Text accessibilityRole="alert" style={ui.error}>Tài khoản chưa được cấp quyền truy cập mục này.</Text></View>:editor?(registration?<DriverEditor key={editor.id??'new'} driverId={editor.id} canRegister={registration&&canRegister} initialStep={editor.step} forceReadOnly={editor.readOnly} onClose={()=>setEditor(null)} onChanged={()=>setRevision(value=>value+1)}/>:<DriverDetail key={editor.id!} driverId={editor.id!} initialStep={editor.step} onClose={()=>setEditor(null)} onChanged={()=>setRevision(value=>value+1)}/>):!registration?<DriverManagement revision={revision} onOpen={(id,step)=>setEditor({id,step})} onCreate={canRegister?()=>router.push('/driver-registration'):undefined}/>:<DriverRegistration revision={revision} onCreate={()=>setEditor({id:null})} onOpen={(id,step,readOnly)=>setEditor({id,step,readOnly})}/>}
  </View></View>{!desktop&&<MobileSidebar open={drawer} onClose={()=>setDrawer(false)} active={active} onNavigate={navigate} width={250}/>}
  <DetailPanel title={account?'Tài khoản quản trị':null} subtitle={user.roleName} onClose={()=>setAccount(false)}><DetailRow label="Họ tên" value={user.fullName}/><DetailRow label="Email" value={user.email}/><DetailRow label="Mã nhân viên" value={user.employeeCode}/><DetailRow label="Bộ phận" value={user.departmentName||'Toàn hệ thống'}/>{!!accountError&&<Text accessibilityRole="alert" style={ui.error}>{accountError}</Text>}<Button label={signingOut?'Đang đăng xuất…':'Đăng xuất'} onPress={()=>void signOut()} disabled={signingOut}/></DetailPanel>
 </SafeAreaView>;
}
const s=StyleSheet.create({screen:{flex:1,backgroundColor:colors.background},shell:{flex:1,flexDirection:'row'},workspace:{flex:1,minWidth:0},content:{padding:26,gap:20}});
