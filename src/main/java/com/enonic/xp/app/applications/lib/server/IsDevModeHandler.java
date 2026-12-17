package com.enonic.xp.app.applications.lib.server;

import com.enonic.xp.script.bean.BeanContext;
import com.enonic.xp.script.bean.ScriptBean;
import com.enonic.xp.server.RunMode;

public final class IsDevModeHandler
    implements ScriptBean
{
    // ! Java because no JS lib carries the run mode: `RunMode` is a static read of `xp.runMode`, fixed
    // ! for the life of the process, with no service behind it to look up.
    public boolean execute()
    {
        return RunMode.isDev();
    }

    @Override
    public void initialize( final BeanContext context )
    {
        // Nothing to look up: the run mode is a system property.
    }
}
