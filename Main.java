package app.timeora.clock;
import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.content.res.AssetFileDescriptor;
import android.net.Uri;
import android.os.*;
import android.provider.CalendarContract;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.util.*;
import java.util.zip.GZIPInputStream;
import java.time.*;
import java.time.zone.*;
import org.json.*;

public class Main extends Activity {
 WebView web;
 static SharedPreferences prefs(Context c){return c.getSharedPreferences("timeora",0);}
 public void onCreate(Bundle b){
  super.onCreate(b);
  web=new WebView(this);
  web.setBackgroundColor(0xff12161b);
  FrameLayout frame=new FrameLayout(this);
  frame.addView(web);
  frame.setBackgroundColor(0xff12161b);
  frame.setOnApplyWindowInsetsListener((v,i)->{
   v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
   return i.consumeSystemWindowInsets();
  });
  if(Build.VERSION.SDK_INT>=30)getWindow().setDecorFitsSystemWindows(false);
  setContentView(frame);
  WebSettings s=web.getSettings();
  s.setJavaScriptEnabled(true);
  s.setAllowContentAccess(false);
  s.setAllowFileAccess(false);
  s.setBlockNetworkLoads(true);
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
  });
  web.addJavascriptInterface(new Bridge(),"Native");
  web.loadUrl("file:///android_asset/index.html");
 }
 public void onBackPressed(){web.evaluateJavascript("back()",r->{if(!"true".equals(r))finish();});}
 public void onDestroy(){web.destroy();super.onDestroy();}
 class Bridge {
  @JavascriptInterface public void pickTime(int hour,int minute,boolean military,boolean light,String language){
   runOnUiThread(()->{
    if(isFinishing()||isDestroyed())return;
    int style=light?R.style.ClockLight:R.style.ClockDark;
    ContextThemeWrapper themed=new ContextThemeWrapper(Main.this,style);
    android.content.res.Configuration config=new android.content.res.Configuration();
    config.setLocale(Locale.forLanguageTag(language));
    themed.applyOverrideConfiguration(config);
    TimePickerDialog picker=new TimePickerDialog(themed,style,(view,h,m)->
     web.evaluateJavascript("finishTime("+h+","+m+")",null),hour,minute,military);
    picker.setOnDismissListener(dialog->web.evaluateJavascript("finishTime()",null));
    picker.show();
   });
  }
  @JavascriptInterface public String zones(){return new JSONArray(ZoneId.getAvailableZoneIds()).toString();}
  @JavascriptInterface public String load(){return prefs(Main.this).getString("data","{}");}
  @JavascriptInterface public String link(){Uri u=getIntent().getData();return u==null?"":u.toString();}
  @JavascriptInterface public void save(String data){
   prefs(Main.this).edit().putString("data",data).apply();
   refresh(Main.this,World.class);refresh(Main.this,Focus.class);
  }
  @JavascriptInterface public String catalog(){
   try(InputStream in=getAssets().open("catalog.json")){return read(in);}catch(Exception e){return "null";}
  }
  String read(InputStream in)throws IOException{
   ByteArrayOutputStream out=new ByteArrayOutputStream();
   byte[] buf=new byte[32768];int n;
   while((n=in.read(buf))!=-1)out.write(buf,0,n);
   return out.toString("UTF-8");
  }
  @JavascriptInterface public String block(int part,long offset,int length){
   try(AssetFileDescriptor f=getAssets().openFd("geo"+part+".bin");InputStream in=f.createInputStream()){
    if(offset<0||length<=0||offset+length>f.getLength()||in.skip(offset)!=offset)return "null";
    byte[] bytes=new byte[length];new DataInputStream(in).readFully(bytes);
    try(GZIPInputStream g=new GZIPInputStream(new ByteArrayInputStream(bytes))){return read(g);}
   }catch(Exception e){return "null";}
  }
  @JavascriptInterface public String transition(String id,long ms){
   try{
    ZoneRules rules=ZoneId.of(id).getRules();
    Instant t=Instant.ofEpochMilli(ms);
    ZoneOffsetTransition next=rules.nextTransition(t);
    return new JSONArray().put(rules.isDaylightSavings(t)).put(next==null?0:next.toEpochSecond()*1000).put(next==null?0:next.getDuration().toMinutes()).toString();
   }catch(Exception e){return "[]";}
  }
  @JavascriptInterface public void pin(boolean focus){
   AppWidgetManager m=AppWidgetManager.getInstance(Main.this);
   runOnUiThread(()->{if(!m.requestPinAppWidget(new ComponentName(Main.this,focus?Focus.class:World.class),null,null))Toast.makeText(Main.this,"Use your launcher’s widget menu",Toast.LENGTH_LONG).show();});
  }
  @JavascriptInterface public void send(int type,String value,long ms){
   runOnUiThread(()->{
    Intent i;
    if(type==1)i=new Intent(Intent.ACTION_INSERT,CalendarContract.Events.CONTENT_URI)
     .putExtra("title","Timeora").putExtra("description",value).putExtra("beginTime",ms).putExtra("endTime",ms+3600000);
    else if(type==2&&value.startsWith("https://calendar.google.com/"))i=new Intent(Intent.ACTION_VIEW,Uri.parse(value));
    else i=Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,value),"Timeora");
    try{startActivity(i);}catch(ActivityNotFoundException e){Toast.makeText(Main.this,"No compatible app",Toast.LENGTH_LONG).show();}
   });
  }
 }
 public static class World extends AppWidgetProvider{
  public void onUpdate(Context c,AppWidgetManager m,int[] ids){refresh(c,getClass());}
 }
 public static class Focus extends World{}
 static void refresh(Context c,Class<?> cls){
  AppWidgetManager m=AppWidgetManager.getInstance(c);
  ComponentName component=new ComponentName(c,cls);
  if(m.getAppWidgetIds(component).length==0)return;
  RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.widget);
  int[] names={R.id.n0,R.id.n1,R.id.n2},times={R.id.t0,R.id.t1,R.id.t2};
  try{
   JSONObject o=new JSONObject(prefs(c).getString("data","{}"));
   JSONArray list=o.optJSONArray("cities");
   String format=o.optBoolean("mil")?"HH:mm":"h:mm a";
   for(int j=0;j<3;j++){
    JSONArray city=list==null?null:list.optJSONArray(j);
    boolean show=j==0||(cls==World.class&&city!=null);
    v.setViewVisibility(times[j],show?0:8);v.setViewVisibility(names[j],show?0:8);
    if(show){
     v.setTextViewText(names[j],city==null?"Local":city.getString(0));
     v.setString(times[j],"setTimeZone",city==null?TimeZone.getDefault().getID():city.getString(2));
     v.setCharSequence(times[j],"setFormat12Hour",format);
     v.setCharSequence(times[j],"setFormat24Hour",format);
    }
   }
  }catch(JSONException ignored){}
  v.setOnClickPendingIntent(R.id.body,PendingIntent.getActivity(c,0,new Intent(c,Main.class),PendingIntent.FLAG_IMMUTABLE));
  m.updateAppWidget(component,v);
 }
}
